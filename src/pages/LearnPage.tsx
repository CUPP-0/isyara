import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Flame, Heart, Lock, Play, Star, Target, Trophy, Zap } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { OtterMascot3D } from '../components/mascot/OtterMascot3D';
import { useAuth, type DailyMissionItem, type UserStats } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface LessonNode {
  id: number;
  unitId: number;
  title: string;
  description: string;
  xpReward: number;
  sortOrder: number;
  estimatedMinutes: number;
  isCompleted: boolean;
  isUnlocked: boolean;
  bestScore: number;
}

interface UnitNode {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  coverImage: string | null;
  accentColor: string;
  lessons: LessonNode[];
  completedCount: number;
  totalCount: number;
  progressPercent: number;
}

interface LearnPathResponse {
  stats: UserStats;
  missions: DailyMissionItem[];
  units: UnitNode[];
  miniLeaderboard: {
    id: number;
    username: string;
    totalXp: number;
    currentStreak: number;
  }[];
}

export const LearnPage: React.FC = () => {
  const { user, setStatsLocal, refreshMe } = useAuth();
  const [data, setData] = useState<LearnPathResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refilling, setRefilling] = useState(false);

  const loadPath = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<LearnPathResponse>('/api/learn/path');
      setData(res);
      setStatsLocal(res.stats);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat jalur belajar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPath();
  }, []);

  const handleRefillHearts = async () => {
    setRefilling(true);
    try {
      const res = await apiFetch<{ stats: UserStats }>('/api/stats/refill-hearts', {
        method: 'POST',
      });
      setStatsLocal(res.stats);
      await loadPath();
      await refreshMe();
    } finally {
      setRefilling(false);
    }
  };

  const unitAccentClasses = (color: string) => {
    if (color === 'green') return 'bg-[#16A34A] text-white';
    if (color === 'yellow') return 'bg-[#CA8A04] text-white';
    return 'bg-[#1E88E5] text-white';
  };

  const dailyGoalXp = user?.dailyGoalXp ?? 50;
  const todayXp = data?.stats.todayXp ?? 0;
  const dailyGoalPercent = Math.min(100, Math.round((todayXp / dailyGoalXp) * 100));

  return (
    <AppShell>
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <div className="h-36 rounded-3xl bg-white border border-[#E2ECF9] animate-pulse" />
            <div className="h-64 rounded-3xl bg-white border border-[#E2ECF9] animate-pulse" />
          </div>
          <div className="lg:col-span-4 space-y-4">
            <div className="h-52 rounded-3xl bg-white border border-[#E2ECF9] animate-pulse" />
          </div>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-white border border-[#FECACA] text-center space-y-3">
          <p className="font-bold text-[#B91C1C]">{error}</p>
          <button
            type="button"
            onClick={loadPath}
            className="px-4 py-2 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            Muat Ulang
          </button>
        </div>
      ) : data ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Learning Path Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Greeting Card with Otter Mascot */}
            <div className="rounded-3xl bg-white border border-[#DCE8F8] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 bg-[#EBF4FF] rounded-2xl overflow-hidden">
                <OtterMascot3D mood="greet" height={170} interactive={false} />
              </div>
              <div className="sm:col-span-8 space-y-2">
                <h1 className="font-display text-2xl font-extrabold text-[#0F2342]">
                  Halo, {user?.username || 'Pembelajar'}!
                </h1>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Level <span className="font-bold text-[#1E88E5] tabular-nums">{data.stats.level}</span>
                  <span aria-hidden="true"> · </span>
                  {data.stats.currentStreak > 0
                    ? `Streak aktif ${data.stats.currentStreak} hari berturut-turut.`
                    : 'Selesaikan 1 pelajaran hari ini untuk memulai streak-mu.'}
                </p>

                {/* Daily Goal Bar */}
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[#0F2342]">
                      <Target className="w-4 h-4 text-[#1E88E5]" />
                      Target Harian
                    </span>
                    <span className="font-mono text-[#1E88E5] tabular-nums">
                      {todayXp} / {dailyGoalXp} XP
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#E2ECF9] overflow-hidden">
                    <div
                      className="h-full bg-[#22C55E] rounded-full transition-all duration-300"
                      style={{ width: `${dailyGoalPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Out of Hearts Notice */}
            {data.stats.hearts <= 0 && (
              <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display font-bold text-[#991B1B]">
                    Hati belajarmu sedang habis!
                  </p>
                  <p className="text-sm text-[#7F1D1D] mt-0.5">
                    Pulihkan hati sekarang agar bisa melanjutkan sesi kuis BISINDO.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={refilling}
                  onClick={handleRefillHearts}
                  className="px-4 py-2.5 rounded-xl bg-[#DC2626] text-white text-sm font-bold hover:bg-[#B91C1C] whitespace-nowrap"
                >
                  {refilling ? 'Memulihkan...' : 'Pulihkan 5 Hati'}
                </button>
              </div>
            )}

            {/* Units & Winding Learning Path */}
            <div className="space-y-8">
              {data.units.map((unit) => (
                <section
                  key={unit.id}
                  className="rounded-3xl bg-white border border-[#DCE8F8] overflow-hidden"
                >
                  <div className={`p-5 sm:p-6 ${unitAccentClasses(unit.accentColor)}`}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold">
                          {unit.title}
                        </h2>
                        <p className="text-sm opacity-90 mt-0.5">{unit.subtitle}</p>
                      </div>
                      <Link
                        to={`/learn/unit/${unit.id}`}
                        className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold whitespace-nowrap"
                      >
                        Detail Unit · {unit.completedCount}/{unit.totalCount}
                      </Link>
                    </div>
                    <div className="mt-4 h-2.5 rounded-full bg-black/20 overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full transition-all duration-300"
                        style={{ width: `${unit.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    {unit.lessons.map((lesson, idx) => {
                      const offsetClass =
                        idx % 3 === 1
                          ? 'sm:ml-10'
                          : idx % 3 === 2
                            ? 'sm:ml-20'
                            : '';

                      return (
                        <div
                          key={lesson.id}
                          className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-4 rounded-2xl border transition-colors ${offsetClass} ${
                            lesson.isCompleted
                              ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                              : lesson.isUnlocked
                                ? 'bg-[#F8FBFF] border-[#93C5FD]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-75'
                          }`}
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div
                              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-bold ${
                                lesson.isCompleted
                                  ? 'bg-[#22C55E] text-white'
                                  : lesson.isUnlocked
                                    ? 'bg-[#1E88E5] text-white'
                                    : 'bg-[#E2E8F0] text-[#64748B]'
                              }`}
                            >
                              {lesson.isCompleted ? (
                                <Check className="w-6 h-6" />
                              ) : lesson.isUnlocked ? (
                                <Star className="w-5 h-5 fill-white" />
                              ) : (
                                <Lock className="w-5 h-5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-display font-extrabold text-base text-[#0F2342] truncate">
                                {lesson.title}
                              </h3>
                              <p className="text-xs text-[#475569] mt-0.5 line-clamp-1">
                                {lesson.description}
                              </p>
                              <div className="mt-1 text-xs text-[#64748B] font-medium tabular-nums">
                                <span>+{lesson.xpReward} XP</span>
                                <span aria-hidden="true"> · </span>
                                <span>{lesson.estimatedMinutes} menit</span>
                                {lesson.isCompleted && (
                                  <>
                                    <span aria-hidden="true"> · </span>
                                    <span className="text-[#16A34A] font-bold">
                                      Skor Terbaik {lesson.bestScore}%
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {lesson.isUnlocked ? (
                            <Link
                              to={`/lesson/${lesson.id}`}
                              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-all ${
                                lesson.isCompleted
                                  ? 'bg-white border border-[#86EFAC] text-[#15803D] hover:bg-[#DCFCE7]'
                                  : 'bg-[#1E88E5] text-white shadow-[0_3px_0_#1565C0] hover:bg-[#1565C0] active:translate-y-0.5 active:shadow-none'
                              }`}
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>{lesson.isCompleted ? 'Latih Lagi' : 'Mulai'}</span>
                            </Link>
                          ) : (
                            <span className="text-xs font-bold text-[#64748B] whitespace-nowrap shrink-0">
                              Terkunci
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>

          {/* Right Panel: Stats, Daily Missions & Mini Leaderboard */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Quick Stats */}
            <div className="rounded-3xl bg-white border border-[#DCE8F8] p-5 space-y-4">
              <h2 className="font-display font-extrabold text-lg text-[#0F2342]">
                Statistik Belajarmu
              </h2>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9]">
                  <Zap className="w-5 h-5 text-[#1E88E5] mx-auto mb-1" />
                  <p className="font-mono font-bold text-base tabular-nums">{data.stats.totalXp}</p>
                  <p className="text-[11px] text-[#64748B]">Total XP</p>
                </div>
                <div className="p-3 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
                  <Flame className="w-5 h-5 text-[#D97706] mx-auto mb-1" />
                  <p className="font-mono font-bold text-base tabular-nums">
                    {data.stats.currentStreak}
                  </p>
                  <p className="text-[11px] text-[#64748B]">Streak</p>
                </div>
                <div className="p-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
                  <Heart className="w-5 h-5 text-[#DC2626] mx-auto mb-1" />
                  <p className="font-mono font-bold text-base tabular-nums">{data.stats.hearts}</p>
                  <p className="text-[11px] text-[#64748B]">Hati</p>
                </div>
              </div>
              <div className="pt-2 border-t border-[#E2ECF9] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#475569]">
                  Saldo Toko:{' '}
                  <strong className="font-mono text-[#1E88E5] tabular-nums">
                    {data.stats.availableXp} XP
                  </strong>
                </span>
                <Link to="/shop" className="font-extrabold text-[#1E88E5] hover:underline">
                  Buka Toko XP →
                </Link>
              </div>
            </div>

            {/* Daily Missions */}
            <div className="rounded-3xl bg-white border border-[#DCE8F8] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-extrabold text-lg text-[#0F2342]">
                  Misi Harian
                </h2>
                <span className="text-xs font-bold text-[#1E88E5]">Bonus XP</span>
              </div>
              <div className="space-y-3">
                {data.missions.map((m) => {
                  const pct = Math.min(100, Math.round((m.progress / m.targetCount) * 100));
                  return (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span className="text-[#0F2342]">{m.title}</span>
                        <span className="font-mono text-[#16A34A] tabular-nums">
                          +{m.xpBonus} XP
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-[#E2ECF9] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              m.isCompleted ? 'bg-[#22C55E]' : 'bg-[#FACC15]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] font-bold text-[#475569] tabular-nums">
                          {m.progress}/{m.targetCount}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mini Leaderboard */}
            <div className="rounded-3xl bg-white border border-[#DCE8F8] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-extrabold text-lg text-[#0F2342] inline-flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#EAB308]" />
                  Peringkat Teratas
                </h2>
                <Link to="/leaderboard" className="text-xs font-bold text-[#1E88E5] hover:underline">
                  Lihat Semua
                </Link>
              </div>
              <div className="space-y-2.5">
                {data.miniLeaderboard.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm ${
                      entry.id === user?.id ? 'bg-[#EBF4FF] font-bold' : 'bg-[#F8FBFF]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs font-bold text-[#64748B] w-4 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="truncate text-[#0F2342]">{entry.username}</span>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#1E88E5] tabular-nums shrink-0">
                      {entry.totalXp} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </AppShell>
  );
};
