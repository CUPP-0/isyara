import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { apiFetch, setMemoryToken } from '../lib/api';
import { auth, googleAuthProvider } from '../lib/firebase';

export interface AuthUser {
  id: number;
  uid: string;
  email: string;
  username: string;
  role: 'admin' | 'user';
  avatarUrl: string | null;
  dailyGoalXp: number;
}

export interface UserStats {
  totalXp: number;
  availableXp: number;
  totalXpSpent: number;
  weeklyXp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  hearts: number;
  maxHearts: number;
  todayXp: number;
  todayLessons: number;
  todayQuestions: number;
}

export interface DailyMissionItem {
  id: number;
  missionId: number;
  code: string;
  title: string;
  description: string;
  missionType: string;
  targetCount: number;
  xpBonus: number;
  progress: number;
  isCompleted: boolean;
  xpClaimed: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  stats: UserStats | null;
  missions: DailyMissionItem[];
  hasAdmin: boolean;
  loading: boolean;
  refreshMe: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (username: string, email: string, password: string) => Promise<AuthUser>;
  loginWithGoogle: () => Promise<AuthUser>;
  claimAdmin: (
    email: string,
    username: string,
    password: string,
    passcode?: string,
  ) => Promise<AuthUser>;
  logout: () => Promise<void>;
  setStatsLocal: (nextStats: UserStats) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [missions, setMissions] = useState<DailyMissionItem[]>([]);
  const [hasAdmin, setHasAdmin] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshMe = useCallback(async () => {
    try {
      const data = await apiFetch<{
        user: AuthUser | null;
        stats: UserStats | null;
        missions?: DailyMissionItem[];
        hasAdmin: boolean;
      }>('/api/auth/me');
      setUser(data.user);
      setStats(data.stats);
      setMissions(data.missions ?? []);
      setHasAdmin(data.hasAdmin);
    } catch {
      setUser(null);
      setStats(null);
      setMissions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: AuthUser; stats: UserStats }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
    );
    setMemoryToken(res.token);
    setUser(res.user);
    setStats(res.stats);
    await refreshMe();
    return res.user;
  };

  const register = async (username: string, email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: AuthUser; stats: UserStats }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ username, email, password }),
      },
    );
    setMemoryToken(res.token);
    setUser(res.user);
    setStats(res.stats);
    await refreshMe();
    return res.user;
  };

  const loginWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleAuthProvider);
    const idToken = await cred.user.getIdToken();
    const res = await apiFetch<{ token: string; user: AuthUser; stats: UserStats }>(
      '/api/auth/google',
      {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      },
    );
    setMemoryToken(res.token);
    setUser(res.user);
    setStats(res.stats);
    await refreshMe();
    return res.user;
  };

  const claimAdmin = async (
    email: string,
    username: string,
    password: string,
    passcode?: string,
  ) => {
    const res = await apiFetch<{ token: string; user: AuthUser; stats: UserStats }>(
      '/api/auth/claim-admin',
      {
        method: 'POST',
        body: JSON.stringify({ email, username, password, passcode }),
      },
    );
    setMemoryToken(res.token);
    setUser(res.user);
    setStats(res.stats);
    await refreshMe();
    return res.user;
  };

  const logout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setMemoryToken(null);
    setUser(null);
    setStats(null);
    setMissions([]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        missions,
        hasAdmin,
        loading,
        refreshMe,
        login,
        register,
        loginWithGoogle,
        claimAdmin,
        logout,
        setStatsLocal: setStats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
