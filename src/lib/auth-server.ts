import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { ensureUserStats } from '../db/seed.ts';
import { adminAuth } from './firebase-admin.ts';

const SESSION_COOKIE_NAME = 'isyara_session';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const INITIAL_ADMIN_EMAIL = 'yusufftibazma@gmail.com';

export interface SessionUser {
  id: number;
  uid: string;
  email: string;
  username: string;
  role: 'admin' | 'user';
  avatarUrl: string | null;
  dailyGoalXp: number;
}

export interface AuthRequest extends Request {
  authUser?: SessionUser;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

interface TokenPayload {
  userId: number;
  role: string;
  exp: number;
}

export function signSessionToken(userId: number, role: string): string {
  const payload: TokenPayload = {
    userId,
    role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.userId || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

export function setSessionCookie(res: Response, token: string): void {
  const maxAge = 60 * 60 * 24 * 7;
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`,
  );
}

export function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`,
  );
}

function isSameOriginMutation(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return true;
  }
  const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }
  return hasCustomHeader;
}

export async function getOrCreateFirebaseUser(
  uid: string,
  email: string,
  displayName?: string,
  avatarUrl?: string | null,
): Promise<SessionUser> {
  const normalizedEmail = email.trim().toLowerCase();
  const initialRole = normalizedEmail === INITIAL_ADMIN_EMAIL ? 'admin' : 'user';
  const username =
    displayName?.trim() || normalizedEmail.split('@')[0] || 'Pembelajar';

  const existingByEmail = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail));

  let userRow = existingByEmail[0];
  if (!userRow) {
    const [inserted] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        username,
        role: initialRole,
        avatarUrl: avatarUrl ?? null,
      })
      .onDuplicateKeyUpdate({
        set: { email: normalizedEmail, updatedAt: new Date() },
      });
    const [inserted] = await db.select().from(users).where(eq(users.uid, uid));
    userRow = inserted;
  } else if (userRow.uid !== uid && userRow.uid.startsWith('local_')) {
    const [updated] = await db
      .update(users)
      .set({
        uid,
        role: normalizedEmail === INITIAL_ADMIN_EMAIL ? 'admin' : userRow.role,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userRow.id));
    const [updated] = await db.select().from(users).where(eq(users.id, userRow.id));
    userRow = updated;
  }

  await ensureUserStats(userRow.id);

  return {
    id: userRow.id,
    uid: userRow.uid,
    email: userRow.email,
    username: userRow.username,
    role: userRow.role === 'admin' ? 'admin' : 'user',
    avatarUrl: userRow.avatarUrl,
    dailyGoalXp: userRow.dailyGoalXp,
  };
}

export async function resolveAuthUser(req: Request): Promise<SessionUser | null> {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const sessionPayload = verifySessionToken(token);
      if (sessionPayload) {
        const rows = await db
          .select()
          .from(users)
          .where(eq(users.id, sessionPayload.userId));
        const u = rows[0];
        if (u) {
          return {
            id: u.id,
            uid: u.uid,
            email: u.email,
            username: u.username,
            role: u.role === 'admin' ? 'admin' : 'user',
            avatarUrl: u.avatarUrl,
            dailyGoalXp: u.dailyGoalXp,
          };
        }
      }

      try {
        const decoded = await adminAuth.verifyIdToken(token);
        if (decoded.email) {
          return await getOrCreateFirebaseUser(
            decoded.uid,
            decoded.email,
            decoded.name,
            decoded.picture ?? null,
          );
        }
      } catch {
        // Fall through to cookie check
      }
    }
  }

  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (cookieToken) {
    if (!isSameOriginMutation(req)) {
      return null;
    }
    const payload = verifySessionToken(cookieToken);
    if (payload) {
      const rows = await db.select().from(users).where(eq(users.id, payload.userId));
      const u = rows[0];
      if (u) {
        return {
          id: u.id,
          uid: u.uid,
          email: u.email,
          username: u.username,
          role: u.role === 'admin' ? 'admin' : 'user',
          avatarUrl: u.avatarUrl,
          dailyGoalXp: u.dailyGoalXp,
        };
      }
    }
  }

  return null;
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) => {
  try {
    req.authUser = (await resolveAuthUser(req)) ?? undefined;
  } catch (err) {
    console.error('optionalAuth error:', err);
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Silakan masuk untuk melanjutkan.' });
    }
    req.authUser = user;
    next();
  } catch (err) {
    console.error('requireAuth error:', err);
    return res.status(401).json({ error: 'Sesi tidak valid.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = await resolveAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: 'Autentikasi diperlukan.' });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Akses khusus admin.' });
    }
    req.authUser = user;
    next();
  } catch (err) {
    console.error('requireAdmin error:', err);
    return res.status(403).json({ error: 'Akses ditolak.' });
  }
};
