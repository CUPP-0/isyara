import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import { and, asc, count, desc, eq, inArray, like, or, sql } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  achievements,
  activityLogs,
  animations,
  categories,
  lessonProgress,
  lessons,
  questionOptions,
  questions,
  shopItems,
  units,
  userAchievements,
  userAnswers,
  userFavorites,
  users,
  userStats,
  vocabularies,
  xpTransactions,
} from './src/db/schema.ts';
import { ensureSeeded, ensureUserStats } from './src/db/seed.ts';
import {
  type AuthRequest,
  clearSessionCookie,
  getOrCreateFirebaseUser,
  hashPassword,
  optionalAuth,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from './src/lib/auth-server.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  awardRefillHearts,
  completeLessonTransaction,
  refreshDailyAndHearts,
} from './src/services/gamificationService.ts';
import {
  SHOP_CATEGORIES,
  SHOP_RARITIES,
  getAdminShopOverview,
  getEquippedCosmeticsForUser,
  getPublicProfileData,
  getShopCatalogForUser,
  getUserInventoryAndCustomization,
  grantShopItemAdmin,
  purchaseShopItem,
  saveUserCustomization,
} from './src/services/shopService.ts';

dotenv.config();

const app = express();
const PORT = 3000;
const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'uploads');

app.set('trust proxy', 1);
app.use(express.json({ limit: '16mb' }));

// Ensure database is seeded lazily on API requests (no eager startup probe)
app.use('/api', async (_req, _res, next) => {
  await ensureSeeded();
  next();
});

// Serve uploaded local assets safely
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOAD_DIR));

// ==================== PUBLIC OVERVIEW ====================
app.get('/api/public/overview', async (_req, res) => {
  try {
    const [unitRows, lessonCountRows, vocabCountRows, userCountRows, sampleVocabs] =
      await Promise.all([
        db.select().from(units).where(eq(units.isPublished, true)).orderBy(asc(units.sortOrder)),
        db.select({ total: count() }).from(lessons),
        db.select({ total: count() }).from(vocabularies),
        db.select({ total: count() }).from(users),
        db
          .select({
            id: vocabularies.id,
            word: vocabularies.word,
            meaning: vocabularies.meaning,
            gestureGuide: vocabularies.gestureGuide,
            gesturePreset: animations.gesturePreset,
            isValidated: animations.isValidated,
            validatorName: animations.validatorName,
          })
          .from(vocabularies)
          .leftJoin(animations, eq(vocabularies.animationId, animations.id))
          .limit(6),
      ]);

    res.json({
      stats: {
        totalUnits: unitRows.length,
        totalLessons: lessonCountRows[0]?.total ?? 0,
        totalVocabularies: vocabCountRows[0]?.total ?? 0,
        totalLearners: userCountRows[0]?.total ?? 0,
      },
      units: unitRows,
      sampleVocabs,
    });
  } catch (err) {
    console.error('GET /api/public/overview failed:', err);
    res.status(500).json({ error: 'Gagal memuat ringkasan platform.' });
  }
});

// ==================== AUTH ROUTES ====================
app.get('/api/auth/me', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const adminCountRes = await db
      .select({ total: count() })
      .from(users)
      .where(eq(users.role, 'admin'));
    const hasAdmin = (adminCountRes[0]?.total ?? 0) > 0;

    if (!req.authUser) {
      return res.json({ user: null, stats: null, hasAdmin });
    }
    const { stats, missions } = await refreshDailyAndHearts(req.authUser.id);
    res.json({ user: req.authUser, stats, missions, hasAdmin });
  } catch (err) {
    console.error('GET /api/auth/me failed:', err);
    res.status(500).json({ error: 'Gagal memeriksa sesi pengguna.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const username = String(req.body?.username ?? '').trim();
    const password = String(req.body?.password ?? '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Format email tidak valid.' });
    }
    if (!username || username.length < 2 || username.length > 40) {
      return res.status(400).json({ error: 'Nama pengguna harus 2 hingga 40 karakter.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
    }

    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing[0]) {
      return res.status(409).json({ error: 'Email sudah terdaftar.' });
    }

    const uid = `local_${crypto.randomUUID()}`;
    const passwordHash = hashPassword(password);
    const [createdId] = await db.insert(users)
      .values({
        uid,
        email,
        username,
        passwordHash,
        role: 'user',
      })
      .$returningId();
    const [created] = await db.select().from(users).where(eq(users.id, createdId.id));

    const stats = await ensureUserStats(created.id);
    await db.insert(activityLogs).values({
      userId: created.id,
      action: 'user_registered',
      details: `Akun baru terdaftar: ${email}`,
    });

    const token = signSessionToken(created.id, created.role);
    setSessionCookie(res, token);

    res.status(201).json({
      token,
      user: {
        id: created.id,
        uid: created.uid,
        email: created.email,
        username: created.username,
        role: created.role,
        avatarUrl: created.avatarUrl,
        dailyGoalXp: created.dailyGoalXp,
      },
      stats,
    });
  } catch (err) {
    console.error('POST /api/auth/register failed:', err);
    res.status(500).json({ error: 'Registrasi gagal diproses.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email dan kata sandi wajib diisi.' });
    }

    const rows = await db.select().from(users).where(eq(users.email, email));
    const userRow = rows[0];
    if (!userRow || !userRow.passwordHash || !verifyPassword(password, userRow.passwordHash)) {
      return res.status(401).json({ error: 'Email atau kata sandi salah.' });
    }

    const { stats } = await refreshDailyAndHearts(userRow.id);
    const token = signSessionToken(userRow.id, userRow.role);
    setSessionCookie(res, token);

    res.json({
      token,
      user: {
        id: userRow.id,
        uid: userRow.uid,
        email: userRow.email,
        username: userRow.username,
        role: userRow.role === 'admin' ? 'admin' : 'user',
        avatarUrl: userRow.avatarUrl,
        dailyGoalXp: userRow.dailyGoalXp,
      },
      stats,
    });
  } catch (err) {
    console.error('POST /api/auth/login failed:', err);
    res.status(500).json({ error: 'Gagal memproses login.' });
  }
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const idToken = String(req.body?.idToken ?? '');
    if (!idToken) {
      return res.status(400).json({ error: 'Token Google tidak ditemukan.' });
    }
    const decoded = await adminAuth.verifyIdToken(idToken);
    if (!decoded.email) {
      return res.status(400).json({ error: 'Akun Google tidak memiliki email.' });
    }
    const sessionUser = await getOrCreateFirebaseUser(
      decoded.uid,
      decoded.email,
      decoded.name,
      decoded.picture ?? null,
    );
    const { stats } = await refreshDailyAndHearts(sessionUser.id);
    const token = signSessionToken(sessionUser.id, sessionUser.role);
    setSessionCookie(res, token);

    res.json({ token, user: sessionUser, stats });
  } catch (err) {
    console.error('POST /api/auth/google failed:', err);
    res.status(401).json({ error: 'Verifikasi Google Sign-In gagal.' });
  }
});

app.post('/api/auth/claim-admin', async (req, res) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const username = String(req.body?.username ?? 'Admin ISYARA').trim();
    const password = String(req.body?.password ?? '');
    const passcode = String(req.body?.passcode ?? '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Format email tidak valid.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Kata sandi admin minimal 8 karakter.' });
    }

    const envPasscode = process.env.ADMIN_PASSCODE;
    if (envPasscode && envPasscode.length > 0 && passcode !== envPasscode) {
      return res.status(403).json({ error: 'Kode akses admin tidak cocok.' });
    }

    const existingAdmins = await db
      .select({ total: count() })
      .from(users)
      .where(eq(users.role, 'admin'));
    if ((existingAdmins[0]?.total ?? 0) > 0 && !envPasscode) {
      return res.status(403).json({
        error: 'Akun admin awal sudah diklaim. Silakan masuk sebagai admin.',
      });
    }

    const passwordHash = hashPassword(password);
    const existingUser = await db.select().from(users).where(eq(users.email, email));
    let adminUser;

    if (existingUser[0]) {
      await db.update(users)
        .set({ role: 'admin', passwordHash, username, updatedAt: new Date() })
        .where(eq(users.id, existingUser[0].id))
        ;
    const [updated] = await db.select().from(users).where(eq(users.id, existingUser[0].id));
      adminUser = updated;
    } else {
      const [createdId] = await db.insert(users)
        .values({
          uid: `local_${crypto.randomUUID()}`,
          email,
          username,
          passwordHash,
          role: 'admin',
        })
        .$returningId();
    const [created] = await db.select().from(users).where(eq(users.id, createdId.id));
      adminUser = created;
    }

    const stats = await ensureUserStats(adminUser.id);
    const token = signSessionToken(adminUser.id, 'admin');
    setSessionCookie(res, token);

    res.json({
      token,
      user: {
        id: adminUser.id,
        uid: adminUser.uid,
        email: adminUser.email,
        username: adminUser.username,
        role: 'admin',
        avatarUrl: adminUser.avatarUrl,
        dailyGoalXp: adminUser.dailyGoalXp,
      },
      stats,
    });
  } catch (err) {
    console.error('POST /api/auth/claim-admin failed:', err);
    res.status(500).json({ error: 'Gagal menyiapkan akun admin.' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

// ==================== LEARNING PATH & DASHBOARD ====================
app.get('/api/learn/path', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.authUser!.id;
    const { stats, missions } = await refreshDailyAndHearts(userId);

    const [unitList, lessonList, progressList, topLeaderboard] = await Promise.all([
      db.select().from(units).where(eq(units.isPublished, true)).orderBy(asc(units.sortOrder)),
      db.select().from(lessons).where(eq(lessons.isPublished, true)).orderBy(asc(lessons.sortOrder)),
      db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId)),
      db
        .select({
          id: users.id,
          username: users.username,
          avatarUrl: users.avatarUrl,
          totalXp: userStats.totalXp,
          currentStreak: userStats.currentStreak,
        })
        .from(userStats)
        .innerJoin(users, eq(userStats.userId, users.id))
        .orderBy(desc(userStats.totalXp))
        .limit(5),
    ]);

    const completedSet = new Set(
      progressList.filter((p) => p.status === 'completed').map((p) => p.lessonId),
    );
    const progressMap = new Map(progressList.map((p) => [p.lessonId, p]));

    // Sequential unlock across all lessons ordered by (unit.sortOrder, lesson.sortOrder)
    const unitOrderMap = new Map(unitList.map((u) => [u.id, u.sortOrder]));
    const orderedLessons = [...lessonList].sort((a, b) => {
      const ua = unitOrderMap.get(a.unitId) ?? 999;
      const ub = unitOrderMap.get(b.unitId) ?? 999;
      if (ua !== ub) return ua - ub;
      return a.sortOrder - b.sortOrder;
    });

    let previousCompleted = true;
    const unlockedMap = new Map<number, boolean>();
    for (const l of orderedLessons) {
      const isCompleted = completedSet.has(l.id);
      unlockedMap.set(l.id, previousCompleted || isCompleted);
      previousCompleted = isCompleted;
    }

    const enrichedUnits = unitList.map((unit) => {
      const unitLessons = orderedLessons
        .filter((l) => l.unitId === unit.id)
        .map((l) => {
          const prog = progressMap.get(l.id);
          return {
            ...l,
            isCompleted: completedSet.has(l.id),
            isUnlocked: unlockedMap.get(l.id) ?? false,
            bestScore: prog?.bestScore ?? 0,
          };
        });
      const completedCount = unitLessons.filter((l) => l.isCompleted).length;
      return {
        ...unit,
        lessons: unitLessons,
        completedCount,
        totalCount: unitLessons.length,
        progressPercent:
          unitLessons.length > 0
            ? Math.round((completedCount / unitLessons.length) * 100)
            : 0,
      };
    });

    res.json({
      user: req.authUser,
      stats,
      missions,
      units: enrichedUnits,
      miniLeaderboard: topLeaderboard,
    });
  } catch (err) {
    console.error('GET /api/learn/path failed:', err);
    res.status(500).json({ error: 'Gagal memuat jalur belajar.' });
  }
});

app.get('/api/learn/units/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const unitId = Number(req.params.id);
    if (!Number.isFinite(unitId)) {
      return res.status(400).json({ error: 'ID unit tidak valid.' });
    }
    const unitRows = await db.select().from(units).where(eq(units.id, unitId));
    if (!unitRows[0]) return res.status(404).json({ error: 'Unit tidak ditemukan.' });

    const lessonRows = await db
      .select()
      .from(lessons)
      .where(and(eq(lessons.unitId, unitId), eq(lessons.isPublished, true)))
      .orderBy(asc(lessons.sortOrder));

    const progressRows = await db
      .select()
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, req.authUser!.id));
    const progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));

    res.json({
      unit: unitRows[0],
      lessons: lessonRows.map((l, idx) => {
        const prev = idx > 0 ? progressMap.get(lessonRows[idx - 1].id) : null;
        const curr = progressMap.get(l.id);
        return {
          ...l,
          isCompleted: curr?.status === 'completed',
          isUnlocked: idx === 0 || prev?.status === 'completed' || curr?.status === 'completed',
          bestScore: curr?.bestScore ?? 0,
        };
      }),
    });
  } catch (err) {
    console.error('GET /api/learn/units/:id failed:', err);
    res.status(500).json({ error: 'Gagal memuat detail unit.' });
  }
});

// ==================== INTERACTIVE LESSON ====================
app.get('/api/lessons/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isFinite(lessonId)) {
      return res.status(400).json({ error: 'ID pelajaran tidak valid.' });
    }

    const lessonRows = await db.select().from(lessons).where(eq(lessons.id, lessonId));
    const lesson = lessonRows[0];
    if (!lesson) return res.status(404).json({ error: 'Pelajaran tidak ditemukan.' });

    const { stats } = await refreshDailyAndHearts(req.authUser!.id);

    const questionRows = await db
      .select()
      .from(questions)
      .where(eq(questions.lessonId, lessonId))
      .orderBy(asc(questions.sortOrder));

    const enrichedQuestions = await Promise.all(
      questionRows.map(async (q) => {
        const opts = await db
          .select({
            id: questionOptions.id,
            label: questionOptions.label,
            value: questionOptions.value,
            mediaUrl: questionOptions.mediaUrl,
            sortOrder: questionOptions.sortOrder,
          })
          .from(questionOptions)
          .where(eq(questionOptions.questionId, q.id))
          .orderBy(asc(questionOptions.sortOrder));

        let vocabulary = null;
        if (q.vocabularyId) {
          const vRows = await db
            .select({
              id: vocabularies.id,
              word: vocabularies.word,
              meaning: vocabularies.meaning,
              gestureGuide: vocabularies.gestureGuide,
              handshapeNotes: vocabularies.handshapeNotes,
              animationCode: animations.code,
              animationTitle: animations.title,
              gesturePreset: animations.gesturePreset,
              assetUrl: animations.assetUrl,
              videoUrl: animations.videoUrl,
              isValidated: animations.isValidated,
              validatorName: animations.validatorName,
              validationNotes: animations.validationNotes,
            })
            .from(vocabularies)
            .leftJoin(animations, eq(vocabularies.animationId, animations.id))
            .where(eq(vocabularies.id, q.vocabularyId));
          vocabulary = vRows[0] ?? null;
        }

        return {
          id: q.id,
          questionType: q.questionType,
          promptText: q.promptText,
          hintText: q.hintText,
          sortOrder: q.sortOrder,
          options: opts,
          vocabulary,
        };
      }),
    );

    res.json({
      lesson,
      stats,
      questions: enrichedQuestions,
    });
  } catch (err) {
    console.error('GET /api/lessons/:id failed:', err);
    res.status(500).json({ error: 'Gagal memuat sesi pelajaran.' });
  }
});

app.post('/api/lessons/:id/check', requireAuth, async (req: AuthRequest, res) => {
  try {
    const lessonId = Number(req.params.id);
    const questionId = Number(req.body?.questionId);
    const submittedAnswer = String(req.body?.answer ?? '').trim();

    if (!Number.isFinite(lessonId) || !Number.isFinite(questionId) || !submittedAnswer) {
      return res.status(400).json({ error: 'Jawaban tidak lengkap.' });
    }

    const qRows = await db
      .select()
      .from(questions)
      .where(and(eq(questions.id, questionId), eq(questions.lessonId, lessonId)));
    const q = qRows[0];
    if (!q) return res.status(404).json({ error: 'Soal tidak ditemukan.' });

    const { stats } = await refreshDailyAndHearts(req.authUser!.id);
    if (stats.hearts <= 0) {
      return res.status(400).json({
        error: 'Hati belajar kamu sudah habis. Pulihkan hati untuk melanjutkan!',
        heartsEmpty: true,
        hearts: 0,
      });
    }

    const normalizedSubmitted = submittedAnswer.replace(/\s+/g, ' ').trim().toLowerCase();
    const normalizedCorrect = q.correctAnswer.replace(/\s+/g, ' ').trim().toLowerCase();
    const isCorrect = normalizedSubmitted === normalizedCorrect;

    await db.insert(userAnswers).values({
      userId: req.authUser!.id,
      lessonId,
      questionId,
      submittedAnswer,
      isCorrect,
    });

    let nextHearts = stats.hearts;
    if (!isCorrect) {
      nextHearts = Math.max(0, stats.hearts - 1);
      await db
        .update(userStats)
        .set({ hearts: nextHearts, heartsUpdatedAt: new Date() })
        .where(eq(userStats.userId, req.authUser!.id));
    }

    res.json({
      isCorrect,
      correctAnswer: q.correctAnswer,
      hintText: q.hintText,
      hearts: nextHearts,
      heartsEmpty: nextHearts <= 0,
    });
  } catch (err) {
    console.error('POST /api/lessons/:id/check failed:', err);
    res.status(500).json({ error: 'Gagal memeriksa jawaban.' });
  }
});

app.post('/api/lessons/:id/complete', requireAuth, async (req: AuthRequest, res) => {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isFinite(lessonId)) {
      return res.status(400).json({ error: 'ID pelajaran tidak valid.' });
    }

    const qRows = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.lessonId, lessonId));

    const totalQuestions = qRows.length;
    const correctCount = Math.min(
      totalQuestions,
      Math.max(0, Number(req.body?.correctCount ?? 0)),
    );
    const wrongCount = Math.max(0, Number(req.body?.wrongCount ?? 0));

    const result = await completeLessonTransaction({
      userId: req.authUser!.id,
      lessonId,
      correctCount,
      wrongCount,
      totalQuestions,
    });

    res.json(result);
  } catch (err) {
    console.error('POST /api/lessons/:id/complete failed:', err);
    res.status(500).json({ error: 'Gagal menyelesaikan pelajaran.' });
  }
});

app.post('/api/stats/refill-hearts', requireAuth, async (req: AuthRequest, res) => {
  try {
    const updated = await awardRefillHearts(req.authUser!.id);
    res.json({ stats: updated });
  } catch (err) {
    console.error('POST /api/stats/refill-hearts failed:', err);
    res.status(500).json({ error: 'Gagal memulihkan hati.' });
  }
});

// ==================== DICTIONARY ====================
app.get('/api/dictionary', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const search = String(req.query.q ?? '').trim();
    const categorySlug = String(req.query.category ?? '').trim();
    const onlyFavorites = req.query.favorites === 'true';

    const catRows = await db.select().from(categories).orderBy(asc(categories.sortOrder));

    const conditions = [];
    if (search) {
      conditions.push(
        or(
          like(vocabularies.word, `%${search}%`),
          like(vocabularies.meaning, `%${search}%`),
        ),
      );
    }
    if (categorySlug && categorySlug !== 'all') {
      const foundCat = catRows.find((c) => c.slug === categorySlug);
      if (foundCat) {
        conditions.push(eq(vocabularies.categoryId, foundCat.id));
      }
    }

    const rows = await db
      .select({
        id: vocabularies.id,
        word: vocabularies.word,
        meaning: vocabularies.meaning,
        pronunciationHint: vocabularies.pronunciationHint,
        gestureGuide: vocabularies.gestureGuide,
        handshapeNotes: vocabularies.handshapeNotes,
        exampleSentence: vocabularies.exampleSentence,
        difficulty: vocabularies.difficulty,
        categoryId: vocabularies.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        animationId: animations.id,
        animationCode: animations.code,
        animationTitle: animations.title,
        gesturePreset: animations.gesturePreset,
        assetUrl: animations.assetUrl,
        videoUrl: animations.videoUrl,
        isValidated: animations.isValidated,
        validatorName: animations.validatorName,
        validationNotes: animations.validationNotes,
      })
      .from(vocabularies)
      .leftJoin(categories, eq(vocabularies.categoryId, categories.id))
      .leftJoin(animations, eq(vocabularies.animationId, animations.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(vocabularies.word));

    let favoriteIds = new Set<number>();
    if (req.authUser) {
      const favRows = await db
        .select({ vocabularyId: userFavorites.vocabularyId })
        .from(userFavorites)
        .where(eq(userFavorites.userId, req.authUser.id));
      favoriteIds = new Set(favRows.map((f) => f.vocabularyId));
    }

    let items = rows.map((r) => ({
      ...r,
      isFavorite: favoriteIds.has(r.id),
    }));

    if (onlyFavorites) {
      items = items.filter((i) => i.isFavorite);
    }

    res.json({ categories: catRows, items });
  } catch (err) {
    console.error('GET /api/dictionary failed:', err);
    res.status(500).json({ error: 'Gagal memuat kamus BISINDO.' });
  }
});

app.post('/api/dictionary/:id/favorite', requireAuth, async (req: AuthRequest, res) => {
  try {
    const vocabularyId = Number(req.params.id);
    if (!Number.isFinite(vocabularyId)) {
      return res.status(400).json({ error: 'ID kosakata tidak valid.' });
    }
    const existing = await db
      .select()
      .from(userFavorites)
      .where(
        and(
          eq(userFavorites.userId, req.authUser!.id),
          eq(userFavorites.vocabularyId, vocabularyId),
        ),
      );

    if (existing[0]) {
      await db.delete(userFavorites).where(eq(userFavorites.id, existing[0].id));
      return res.json({ isFavorite: false });
    }

    await db.insert(userFavorites).values({
      userId: req.authUser!.id,
      vocabularyId,
    });
    res.json({ isFavorite: true });
  } catch (err) {
    console.error('POST /api/dictionary/:id/favorite failed:', err);
    res.status(500).json({ error: 'Gagal memperbarui favorit.' });
  }
});

// ==================== LEADERBOARD, PROFILE & ACHIEVEMENTS ====================
app.get('/api/leaderboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const mode = req.query.mode === 'weekly' ? 'weekly' : 'total';
    const orderCol = mode === 'weekly' ? userStats.weeklyXp : userStats.totalXp;

    const rows = await db
      .select({
        userId: users.id,
        username: users.username,
        avatarUrl: users.avatarUrl,
        totalXp: userStats.totalXp,
        weeklyXp: userStats.weeklyXp,
        level: userStats.level,
        currentStreak: userStats.currentStreak,
      })
      .from(userStats)
      .innerJoin(users, eq(userStats.userId, users.id))
      .orderBy(desc(orderCol), desc(userStats.totalXp))
      .limit(25);

    res.json({
      mode,
      currentUserId: req.authUser!.id,
      entries: rows.map((r, index) => ({ ...r, rank: index + 1 })),
    });
  } catch (err) {
    console.error('GET /api/leaderboard failed:', err);
    res.status(500).json({ error: 'Gagal memuat papan peringkat.' });
  }
});

app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.authUser!.id;
    const { stats, missions } = await refreshDailyAndHearts(userId);

    const [
      completedCountRows,
      recentLogs,
      unlockedRows,
      allAchievements,
      customization,
      recentTransactions,
    ] = await Promise.all([
      db
        .select({ total: count() })
        .from(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.status, 'completed'))),
      db
        .select()
        .from(activityLogs)
        .where(eq(activityLogs.userId, userId))
        .orderBy(desc(activityLogs.createdAt))
        .limit(10),
      db.select().from(userAchievements).where(eq(userAchievements.userId, userId)),
      db.select().from(achievements),
      getUserInventoryAndCustomization(userId),
      db
        .select()
        .from(xpTransactions)
        .where(eq(xpTransactions.userId, userId))
        .orderBy(desc(xpTransactions.createdAt))
        .limit(20),
    ]);

    const unlockedMap = new Map(unlockedRows.map((u) => [u.achievementId, u.unlockedAt]));

    res.json({
      user: req.authUser,
      stats,
      missions,
      completedLessonsCount: completedCountRows[0]?.total ?? 0,
      recentLogs,
      equipped: customization.equipped,
      settings: customization.settings,
      ownedItemsCount: customization.inventory.length,
      recentTransactions,
      achievements: allAchievements.map((a) => ({
        ...a,
        unlocked: unlockedMap.has(a.id),
        unlockedAt: unlockedMap.get(a.id) ?? null,
      })),
    });
  } catch (err) {
    console.error('GET /api/profile failed:', err);
    res.status(500).json({ error: 'Gagal memuat profil.' });
  }
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const username = String(req.body?.username ?? '').trim();
    const dailyGoalXp = Number(req.body?.dailyGoalXp ?? 50);

    if (!username || username.length < 2 || username.length > 40) {
      return res.status(400).json({ error: 'Nama tampilan harus 2–40 karakter.' });
    }
    const clampedGoal = Math.min(300, Math.max(20, Math.round(dailyGoalXp)));

    await db.update(users)
      .set({ username, dailyGoalXp: clampedGoal, updatedAt: new Date() })
      .where(eq(users.id, req.authUser!.id))
      ;
    const [updated] = await db.select().from(users).where(eq(users.id, req.authUser!.id));

    res.json({
      user: {
        id: updated.id,
        uid: updated.uid,
        email: updated.email,
        username: updated.username,
        role: updated.role === 'admin' ? 'admin' : 'user',
        avatarUrl: updated.avatarUrl,
        dailyGoalXp: updated.dailyGoalXp,
      },
    });
  } catch (err) {
    console.error('PATCH /api/profile failed:', err);
    res.status(500).json({ error: 'Gagal memperbarui profil.' });
  }
});

app.get('/api/achievements', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [allAch, unlocked] = await Promise.all([
      db.select().from(achievements).orderBy(asc(achievements.id)),
      db
        .select()
        .from(userAchievements)
        .where(eq(userAchievements.userId, req.authUser!.id)),
    ]);

    const unlockedMap = new Map(unlocked.map((u) => [u.achievementId, u.unlockedAt]));
    res.json({
      items: allAch.map((a) => ({
        ...a,
        unlocked: unlockedMap.has(a.id),
        unlockedAt: unlockedMap.get(a.id) ?? null,
      })),
    });
  } catch (err) {
    console.error('GET /api/achievements failed:', err);
    res.status(500).json({ error: 'Gagal memuat daftar pencapaian.' });
  }
});

// ==================== XP SHOP, INVENTORY & PROFILE CUSTOMIZATION ====================
app.get('/api/shop', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (req.authUser) {
      await refreshDailyAndHearts(req.authUser.id);
    }
    const result = await getShopCatalogForUser(req.authUser?.id ?? null, {
      search: String(req.query.q ?? ''),
      category: String(req.query.category ?? 'all'),
      rarity: String(req.query.rarity ?? 'all'),
      sort: String(req.query.sort ?? 'featured'),
      ownership: String(req.query.ownership ?? 'all'),
    });
    res.json(result);
  } catch (err) {
    console.error('GET /api/shop failed:', err);
    res.status(500).json({ error: 'Gagal memuat katalog Toko XP.' });
  }
});

app.post('/api/shop/purchase', requireAuth, async (req: AuthRequest, res) => {
  try {
    const itemId = Number(req.body?.itemId);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'Item tidak valid.' });
    }
    await refreshDailyAndHearts(req.authUser!.id);
    const result = await purchaseShopItem(req.authUser!.id, itemId);
    res.status(201).json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal memproses pembelian.';
    const status = message.includes('mencukupi') || message.includes('sudah memiliki') ? 400 : 400;
    res.status(status).json({ error: message });
  }
});

app.get('/api/shop/transactions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await db
      .select()
      .from(xpTransactions)
      .where(eq(xpTransactions.userId, req.authUser!.id))
      .orderBy(desc(xpTransactions.createdAt))
      .limit(50);
    res.json({ items: rows });
  } catch (err) {
    console.error('GET /api/shop/transactions failed:', err);
    res.status(500).json({ error: 'Gagal memuat riwayat transaksi XP.' });
  }
});

app.get('/api/inventory', requireAuth, async (req: AuthRequest, res) => {
  try {
    await refreshDailyAndHearts(req.authUser!.id);
    const result = await getUserInventoryAndCustomization(req.authUser!.id);
    res.json(result);
  } catch (err) {
    console.error('GET /api/inventory failed:', err);
    res.status(500).json({ error: 'Gagal memuat koleksi item.' });
  }
});

app.get('/api/profile/customization', requireAuth, async (req: AuthRequest, res) => {
  try {
    await refreshDailyAndHearts(req.authUser!.id);
    const result = await getUserInventoryAndCustomization(req.authUser!.id);
    res.json(result);
  } catch (err) {
    console.error('GET /api/profile/customization failed:', err);
    res.status(500).json({ error: 'Gagal memuat pengaturan kustomisasi.' });
  }
});

app.put('/api/profile/customization', requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await saveUserCustomization(req.authUser!.id, req.body ?? {});
    res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan kustomisasi profil.';
    res.status(400).json({ error: message });
  }
});

app.get('/api/profile/public/:id', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const targetId = Number(req.params.id);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({ error: 'ID profil tidak valid.' });
    }
    const profile = await getPublicProfileData(
      targetId,
      req.authUser?.id ?? null,
      req.authUser?.role ?? null,
    );
    if (!profile) {
      return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
    }
    res.json(profile);
  } catch (err) {
    console.error('GET /api/profile/public/:id failed:', err);
    res.status(500).json({ error: 'Gagal memuat profil publik.' });
  }
});

// ==================== ADMIN ROUTES ====================
app.get('/api/admin/stats', requireAdmin, async (_req, res) => {
  try {
    const [uCount, cCount, unCount, lCount, vCount, aCount, recentActivity] =
      await Promise.all([
        db.select({ total: count() }).from(users),
        db.select({ total: count() }).from(categories),
        db.select({ total: count() }).from(units),
        db.select({ total: count() }).from(lessons),
        db.select({ total: count() }).from(vocabularies),
        db.select({ total: count() }).from(achievements),
        db
          .select({
            id: activityLogs.id,
            action: activityLogs.action,
            details: activityLogs.details,
            createdAt: activityLogs.createdAt,
            username: users.username,
          })
          .from(activityLogs)
          .leftJoin(users, eq(activityLogs.userId, users.id))
          .orderBy(desc(activityLogs.createdAt))
          .limit(12),
      ]);

    res.json({
      stats: {
        users: uCount[0]?.total ?? 0,
        categories: cCount[0]?.total ?? 0,
        units: unCount[0]?.total ?? 0,
        lessons: lCount[0]?.total ?? 0,
        vocabularies: vCount[0]?.total ?? 0,
        achievements: aCount[0]?.total ?? 0,
      },
      recentActivity,
    });
  } catch (err) {
    console.error('GET /api/admin/stats failed:', err);
    res.status(500).json({ error: 'Gagal memuat statistik admin.' });
  }
});

// Admin: Categories CRUD
app.get('/api/admin/categories', requireAdmin, async (_req, res) => {
  const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder));
  res.json({ items: rows });
});

app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body?.name ?? '').trim();
    const slug = String(req.body?.slug ?? '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-');
    const description = String(req.body?.description ?? '').trim();
    const sortOrder = Number(req.body?.sortOrder ?? 0);
    if (!name || !slug) return res.status(400).json({ error: 'Nama dan slug wajib diisi.' });
    const [createdId] = await db.insert(categories)
      .values({ name, slug, description, sortOrder })
      .$returningId();
    const [created] = await db.select().from(categories).where(eq(categories.id, createdId.id));
    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/categories failed:', err);
    res.status(500).json({ error: 'Gagal menambah kategori.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = String(req.body?.name ?? '').trim();
    const slug = String(req.body?.slug ?? '').trim().toLowerCase();
    const description = String(req.body?.description ?? '').trim();
    const sortOrder = Number(req.body?.sortOrder ?? 0);
    await db.update(categories)
      .set({ name, slug, description, sortOrder })
      .where(eq(categories.id, id))
      ;
    const [updated] = await db.select().from(categories).where(eq(categories.id, id));
    res.json({ item: updated });
  } catch (err) {
    console.error('PUT /api/admin/categories/:id failed:', err);
    res.status(500).json({ error: 'Gagal memperbarui kategori.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(categories).where(eq(categories.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/categories/:id failed:', err);
    res.status(500).json({ error: 'Gagal menghapus kategori.' });
  }
});

// Admin: Units CRUD
app.get('/api/admin/units', requireAdmin, async (_req, res) => {
  const rows = await db.select().from(units).orderBy(asc(units.sortOrder));
  res.json({ items: rows });
});

app.post('/api/admin/units', requireAdmin, async (req, res) => {
  try {
    const title = String(req.body?.title ?? '').trim();
    const subtitle = String(req.body?.subtitle ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const accentColor = String(req.body?.accentColor ?? 'blue');
    const sortOrder = Number(req.body?.sortOrder ?? 1);
    const categoryId = req.body?.categoryId ? Number(req.body.categoryId) : null;
    if (!title) return res.status(400).json({ error: 'Judul unit wajib diisi.' });
    const [createdId] = await db.insert(units)
      .values({ title, subtitle, description, accentColor, sortOrder, categoryId })
      .$returningId();
    const [created] = await db.select().from(units).where(eq(units.id, createdId.id));
    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/units failed:', err);
    res.status(500).json({ error: 'Gagal menambah unit.' });
  }
});

app.put('/api/admin/units/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const title = String(req.body?.title ?? '').trim();
    const subtitle = String(req.body?.subtitle ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const accentColor = String(req.body?.accentColor ?? 'blue');
    const sortOrder = Number(req.body?.sortOrder ?? 1);
    const isPublished = Boolean(req.body?.isPublished ?? true);
    await db.update(units)
      .set({ title, subtitle, description, accentColor, sortOrder, isPublished })
      .where(eq(units.id, id))
      ;
    const [updated] = await db.select().from(units).where(eq(units.id, id));
    res.json({ item: updated });
  } catch (err) {
    console.error('PUT /api/admin/units/:id failed:', err);
    res.status(500).json({ error: 'Gagal memperbarui unit.' });
  }
});

app.delete('/api/admin/units/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(units).where(eq(units.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/units/:id failed:', err);
    res.status(500).json({ error: 'Gagal menghapus unit.' });
  }
});

// Admin: Lessons CRUD
app.get('/api/admin/lessons', requireAdmin, async (_req, res) => {
  const rows = await db
    .select({
      id: lessons.id,
      unitId: lessons.unitId,
      unitTitle: units.title,
      title: lessons.title,
      description: lessons.description,
      xpReward: lessons.xpReward,
      sortOrder: lessons.sortOrder,
      estimatedMinutes: lessons.estimatedMinutes,
      isPublished: lessons.isPublished,
    })
    .from(lessons)
    .leftJoin(units, eq(lessons.unitId, units.id))
    .orderBy(asc(lessons.unitId), asc(lessons.sortOrder));
  res.json({ items: rows });
});

app.post('/api/admin/lessons', requireAdmin, async (req, res) => {
  try {
    const unitId = Number(req.body?.unitId);
    const title = String(req.body?.title ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const xpReward = Number(req.body?.xpReward ?? 20);
    const sortOrder = Number(req.body?.sortOrder ?? 1);
    const estimatedMinutes = Number(req.body?.estimatedMinutes ?? 4);
    if (!Number.isFinite(unitId) || !title) {
      return res.status(400).json({ error: 'Unit dan judul lesson wajib diisi.' });
    }
    const [createdId] = await db.insert(lessons)
      .values({ unitId, title, description, xpReward, sortOrder, estimatedMinutes })
      .$returningId();
    const [created] = await db.select().from(lessons).where(eq(lessons.id, createdId.id));
    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/lessons failed:', err);
    res.status(500).json({ error: 'Gagal menambah lesson.' });
  }
});

app.put('/api/admin/lessons/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const unitId = Number(req.body?.unitId);
    const title = String(req.body?.title ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const xpReward = Number(req.body?.xpReward ?? 20);
    const sortOrder = Number(req.body?.sortOrder ?? 1);
    await db.update(lessons)
      .set({ unitId, title, description, xpReward, sortOrder })
      .where(eq(lessons.id, id))
      ;
    const [updated] = await db.select().from(lessons).where(eq(lessons.id, id));
    res.json({ item: updated });
  } catch (err) {
    console.error('PUT /api/admin/lessons/:id failed:', err);
    res.status(500).json({ error: 'Gagal memperbarui lesson.' });
  }
});

app.delete('/api/admin/lessons/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(lessons).where(eq(lessons.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/lessons/:id failed:', err);
    res.status(500).json({ error: 'Gagal menghapus lesson.' });
  }
});

// Admin: Vocabularies & Animations CRUD
app.get('/api/admin/vocabularies', requireAdmin, async (_req, res) => {
  const [items, anims, cats] = await Promise.all([
    db
      .select({
        id: vocabularies.id,
        word: vocabularies.word,
        meaning: vocabularies.meaning,
        pronunciationHint: vocabularies.pronunciationHint,
        gestureGuide: vocabularies.gestureGuide,
        handshapeNotes: vocabularies.handshapeNotes,
        exampleSentence: vocabularies.exampleSentence,
        difficulty: vocabularies.difficulty,
        categoryId: vocabularies.categoryId,
        categoryName: categories.name,
        animationId: vocabularies.animationId,
        animationTitle: animations.title,
        gesturePreset: animations.gesturePreset,
        assetUrl: animations.assetUrl,
        videoUrl: animations.videoUrl,
        isValidated: animations.isValidated,
        validatorName: animations.validatorName,
      })
      .from(vocabularies)
      .leftJoin(categories, eq(vocabularies.categoryId, categories.id))
      .leftJoin(animations, eq(vocabularies.animationId, animations.id))
      .orderBy(asc(vocabularies.word)),
    db.select().from(animations).orderBy(asc(animations.title)),
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
  ]);
  res.json({ items, animations: anims, categories: cats });
});

app.post('/api/admin/vocabularies', requireAdmin, async (req, res) => {
  try {
    const word = String(req.body?.word ?? '').trim();
    const meaning = String(req.body?.meaning ?? '').trim();
    const gestureGuide = String(req.body?.gestureGuide ?? '').trim();
    const handshapeNotes = String(req.body?.handshapeNotes ?? '').trim();
    const exampleSentence = String(req.body?.exampleSentence ?? '').trim();
    const difficulty = String(req.body?.difficulty ?? 'beginner');
    const categoryId = req.body?.categoryId ? Number(req.body.categoryId) : null;
    const animationId = req.body?.animationId ? Number(req.body.animationId) : null;

    if (!word || !meaning || !gestureGuide) {
      return res.status(400).json({ error: 'Kata, arti, dan panduan gerakan wajib diisi.' });
    }

    const [createdId] = await db.insert(vocabularies)
      .values({
        word,
        meaning,
        gestureGuide,
        handshapeNotes,
        exampleSentence,
        difficulty,
        categoryId,
        animationId,
      })
      .$returningId();
    const [created] = await db.select().from(vocabularies).where(eq(vocabularies.id, createdId.id));
    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/vocabularies failed:', err);
    res.status(500).json({ error: 'Gagal menambah kosakata.' });
  }
});

app.delete('/api/admin/vocabularies/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(vocabularies).where(eq(vocabularies.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/vocabularies/:id failed:', err);
    res.status(500).json({ error: 'Gagal menghapus kosakata.' });
  }
});

app.post('/api/admin/animations', requireAdmin, async (req, res) => {
  try {
    const code = String(req.body?.code ?? '').trim().toLowerCase();
    const title = String(req.body?.title ?? '').trim();
    const gesturePreset = String(req.body?.gesturePreset ?? 'unvalidated').trim();
    const assetUrl = req.body?.assetUrl ? String(req.body.assetUrl).trim() : null;
    const videoUrl = req.body?.videoUrl ? String(req.body.videoUrl).trim() : null;
    const isValidated = Boolean(req.body?.isValidated ?? false);
    const validatorName = req.body?.validatorName ? String(req.body.validatorName).trim() : null;
    if (!code || !title) {
      return res.status(400).json({ error: 'Kode dan judul animasi wajib diisi.' });
    }
    const [createdId] = await db.insert(animations)
      .values({
        code,
        title,
        gesturePreset,
        assetUrl,
        videoUrl,
        isValidated,
        validatorName,
      })
      .$returningId();
    const [created] = await db.select().from(animations).where(eq(animations.id, createdId.id));
    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/animations failed:', err);
    res.status(500).json({ error: 'Gagal menyimpan aset animasi.' });
  }
});

// Safe validated local file upload (base64 JSON payload to avoid extra multipart dependencies)
app.post('/api/admin/upload', requireAdmin, async (req, res) => {
  try {
    const filename = String(req.body?.filename ?? '');
    const dataBase64 = String(req.body?.dataBase64 ?? '');
    if (!filename || !dataBase64) {
      return res.status(400).json({ error: 'File tidak ditemukan.' });
    }

    const allowedExts = new Set([
      '.glb',
      '.gltf',
      '.mp4',
      '.webm',
      '.gif',
      '.jpg',
      '.jpeg',
      '.png',
      '.webp',
      '.mp3',
      '.wav',
      '.ogg',
    ]);
    const ext = path.extname(filename).toLowerCase();
    if (!allowedExts.has(ext)) {
      return res.status(400).json({
        error:
          'Tipe file tidak diizinkan. Gunakan .glb, .gltf, .mp4, .webm, .gif, .jpg, .png, .webp, .mp3, .wav, atau .ogg.',
      });
    }

    const cleanedBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const buffer = Buffer.from(cleanedBase64, 'base64');
    if (buffer.length > 12 * 1024 * 1024) {
      return res.status(400).json({ error: 'Ukuran file maksimal 12 MB.' });
    }

    const safeName = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
    const resolvedPath = path.resolve(UPLOAD_DIR, safeName);
    if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
      return res.status(400).json({ error: 'Nama file tidak valid.' });
    }

    fs.writeFileSync(resolvedPath, buffer);
    res.status(201).json({ url: `/uploads/${safeName}` });
  } catch (err) {
    console.error('POST /api/admin/upload failed:', err);
    res.status(500).json({ error: 'Gagal mengunggah aset.' });
  }
});

// Admin: Questions CRUD
app.get('/api/admin/questions', requireAdmin, async (_req, res) => {
  const [qRows, lessonRows, vocabRows] = await Promise.all([
    db
      .select({
        id: questions.id,
        lessonId: questions.lessonId,
        lessonTitle: lessons.title,
        vocabularyId: questions.vocabularyId,
        questionType: questions.questionType,
        promptText: questions.promptText,
        hintText: questions.hintText,
        correctAnswer: questions.correctAnswer,
        sortOrder: questions.sortOrder,
      })
      .from(questions)
      .leftJoin(lessons, eq(questions.lessonId, lessons.id))
      .orderBy(asc(questions.lessonId), asc(questions.sortOrder)),
    db.select().from(lessons).orderBy(asc(lessons.id)),
    db.select({ id: vocabularies.id, word: vocabularies.word }).from(vocabularies),
  ]);
  res.json({ items: qRows, lessons: lessonRows, vocabularies: vocabRows });
});

app.post('/api/admin/questions', requireAdmin, async (req, res) => {
  try {
    const lessonId = Number(req.body?.lessonId);
    const vocabularyId = req.body?.vocabularyId ? Number(req.body.vocabularyId) : null;
    const questionType = String(req.body?.questionType ?? 'multiple_choice');
    const promptText = String(req.body?.promptText ?? '').trim();
    const hintText = String(req.body?.hintText ?? '').trim();
    const correctAnswer = String(req.body?.correctAnswer ?? '').trim();
    const optionsInput = Array.isArray(req.body?.options) ? req.body.options : [];

    if (!Number.isFinite(lessonId) || !promptText || !correctAnswer) {
      return res.status(400).json({ error: 'Lesson, pertanyaan, dan jawaban benar wajib diisi.' });
    }

    const [createdId] = await db.insert(questions)
      .values({
        lessonId,
        vocabularyId,
        questionType,
        promptText,
        hintText,
        correctAnswer,
      })
      .$returningId();
    const [created] = await db.select().from(questions).where(eq(questions.id, createdId.id));

    if (optionsInput.length > 0) {
      await db.insert(questionOptions).values(
        optionsInput.map((opt: string, idx: number) => ({
          questionId: created.id,
          label: String(opt),
          value: String(opt),
          isCorrect: String(opt).trim().toLowerCase() === correctAnswer.toLowerCase(),
          sortOrder: idx + 1,
        })),
      );
    }

    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/questions failed:', err);
    res.status(500).json({ error: 'Gagal membuat soal.' });
  }
});

app.delete('/api/admin/questions/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(questions).where(eq(questions.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/questions/:id failed:', err);
    res.status(500).json({ error: 'Gagal menghapus soal.' });
  }
});

// Admin: Users & Achievements
app.get('/api/admin/users', requireAdmin, async (_req, res) => {
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      username: users.username,
      role: users.role,
      createdAt: users.createdAt,
      totalXp: userStats.totalXp,
      currentStreak: userStats.currentStreak,
      hearts: userStats.hearts,
    })
    .from(users)
    .leftJoin(userStats, eq(users.id, userStats.userId))
    .orderBy(desc(users.createdAt));
  res.json({ items: rows });
});

app.get('/api/admin/achievements', requireAdmin, async (_req, res) => {
  const rows = await db.select().from(achievements).orderBy(asc(achievements.id));
  res.json({ items: rows });
});

app.post('/api/admin/achievements', requireAdmin, async (req, res) => {
  try {
    const code = String(req.body?.code ?? '').trim().toLowerCase();
    const title = String(req.body?.title ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const iconKey = String(req.body?.iconKey ?? 'award');
    const ruleType = String(req.body?.ruleType ?? 'lessons_completed');
    const ruleTarget = Number(req.body?.ruleTarget ?? 1);
    const xpBonus = Number(req.body?.xpBonus ?? 25);
    if (!code || !title) {
      return res.status(400).json({ error: 'Kode dan judul pencapaian wajib diisi.' });
    }
    const [createdId] = await db.insert(achievements)
      .values({ code, title, description, iconKey, ruleType, ruleTarget, xpBonus })
      .$returningId();
    const [created] = await db.select().from(achievements).where(eq(achievements.id, createdId.id));
    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/achievements failed:', err);
    res.status(500).json({ error: 'Gagal menambah pencapaian.' });
  }
});

app.delete('/api/admin/achievements/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(achievements).where(eq(achievements.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/achievements/:id failed:', err);
    res.status(500).json({ error: 'Gagal menghapus pencapaian.' });
  }
});

// Admin: XP Shop Management
app.get('/api/admin/shop', requireAdmin, async (_req, res) => {
  try {
    const data = await getAdminShopOverview();
    res.json(data);
  } catch (err) {
    console.error('GET /api/admin/shop failed:', err);
    res.status(500).json({ error: 'Gagal memuat data Toko XP admin.' });
  }
});

app.post('/api/admin/shop', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const name = String(req.body?.name ?? '').trim();
    const rawSlug = String(req.body?.slug ?? name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    const description = String(req.body?.description ?? '').trim();
    const category = String(req.body?.category ?? '').trim().toLowerCase();
    const rarity = String(req.body?.rarity ?? 'common').trim().toLowerCase();
    const priceXp = Math.max(0, Math.round(Number(req.body?.priceXp ?? 0)));
    const previewUrl = req.body?.previewUrl ? String(req.body.previewUrl).trim() : null;
    const assetUrl = req.body?.assetUrl ? String(req.body.assetUrl).trim() : null;
    const audioUrl = req.body?.audioUrl ? String(req.body.audioUrl).trim() : null;
    const presetKey = String(req.body?.presetKey ?? 'default').trim();
    const metadataJson =
      typeof req.body?.metadataJson === 'string'
        ? req.body.metadataJson
        : JSON.stringify(req.body?.metadataJson ?? {});
    const isActive = Boolean(req.body?.isActive ?? true);
    const isLimited = Boolean(req.body?.isLimited ?? false);
    const isFeatured = Boolean(req.body?.isFeatured ?? false);

    if (!name || !rawSlug) {
      return res.status(400).json({ error: 'Nama dan slug item wajib diisi.' });
    }
    if (!(SHOP_CATEGORIES as readonly string[]).includes(category)) {
      return res.status(400).json({ error: 'Kategori item tidak valid.' });
    }
    if (!(SHOP_RARITIES as readonly string[]).includes(rarity)) {
      return res.status(400).json({ error: 'Rarity item tidak valid.' });
    }

    const [createdId] = await db.insert(shopItems)
      .values({
        name,
        slug: rawSlug,
        description,
        category,
        rarity,
        priceXp,
        previewUrl,
        assetUrl,
        audioUrl,
        presetKey,
        metadataJson,
        isActive,
        isLimited,
        isFeatured,
      })
      .$returningId();
    const [created] = await db.select().from(shopItems).where(eq(shopItems.id, createdId.id));

    await db.insert(activityLogs).values({
      userId: req.authUser!.id,
      action: 'admin_shop_create',
      details: `Menambahkan item Toko XP "${created.name}" (${created.priceXp} XP)`,
    });

    res.status(201).json({ item: created });
  } catch (err) {
    console.error('POST /api/admin/shop failed:', err);
    res.status(500).json({ error: 'Gagal menambahkan item Toko XP.' });
  }
});

app.put('/api/admin/shop/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID item tidak valid.' });
    }

    const name = String(req.body?.name ?? '').trim();
    const description = String(req.body?.description ?? '').trim();
    const category = String(req.body?.category ?? '').trim().toLowerCase();
    const rarity = String(req.body?.rarity ?? 'common').trim().toLowerCase();
    const priceXp = Math.max(0, Math.round(Number(req.body?.priceXp ?? 0)));
    const previewUrl = req.body?.previewUrl ? String(req.body.previewUrl).trim() : null;
    const assetUrl = req.body?.assetUrl ? String(req.body.assetUrl).trim() : null;
    const audioUrl = req.body?.audioUrl ? String(req.body.audioUrl).trim() : null;
    const presetKey = String(req.body?.presetKey ?? 'default').trim();
    const isActive = Boolean(req.body?.isActive ?? true);
    const isLimited = Boolean(req.body?.isLimited ?? false);
    const isFeatured = Boolean(req.body?.isFeatured ?? false);

    if (!name) return res.status(400).json({ error: 'Nama item wajib diisi.' });
    if (!(SHOP_CATEGORIES as readonly string[]).includes(category)) {
      return res.status(400).json({ error: 'Kategori item tidak valid.' });
    }
    if (!(SHOP_RARITIES as readonly string[]).includes(rarity)) {
      return res.status(400).json({ error: 'Rarity item tidak valid.' });
    }

    await db.update(shopItems)
      .set({
        name,
        description,
        category,
        rarity,
        priceXp,
        previewUrl,
        assetUrl,
        audioUrl,
        presetKey,
        isActive,
        isLimited,
        isFeatured,
        updatedAt: new Date(),
      })
      .where(eq(shopItems.id, id))
      ;
    const [updated] = await db.select().from(shopItems).where(eq(shopItems.id, id));

    if (!updated) return res.status(404).json({ error: 'Item tidak ditemukan.' });
    res.json({ item: updated });
  } catch (err) {
    console.error('PUT /api/admin/shop/:id failed:', err);
    res.status(500).json({ error: 'Gagal memperbarui item Toko XP.' });
  }
});

app.delete('/api/admin/shop/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(shopItems).where(eq(shopItems.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/shop/:id failed:', err);
    res.status(500).json({ error: 'Gagal menghapus item Toko XP.' });
  }
});

app.post('/api/admin/shop/grant', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const targetUserId = Number(req.body?.targetUserId);
    const itemId = Number(req.body?.itemId);
    if (!Number.isInteger(targetUserId) || !Number.isInteger(itemId)) {
      return res.status(400).json({ error: 'Pilih pengguna dan item yang valid.' });
    }
    const result = await grantShopItemAdmin(req.authUser!.id, targetUserId, itemId);
    res.status(201).json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Gagal menghadiahkan item.';
    res.status(400).json({ error: message });
  }
});

// ==================== VITE / STATIC SERVING ====================
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ISYARA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
