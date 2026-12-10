import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Flame, Medal, Trophy } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { apiFetch } from '../lib/api';

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  totalXp: number;
  weeklyXp: number;
  level: number;
  currentStreak: number;
}

export const LeaderboardPage: React.FC = () => {
  const [mode, setMode] = useState<'total' | 'weekly'>('total');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiFetch<{
      currentUserId: number;
      entries: LeaderboardEntry[];
    }>(`/api/leaderboard?mode=${mode}`)
      .then((res) => {
        setEntries(res.entries);
        setCurrentUserId(res.currentUserId);
      })
      .finally(() => setLoading(false));
  }, [mode]);

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342] inline-flex items-center gap-2.5">
              <Trophy className="w-7 h-7 text-[#EAB308]" />
              <span>Papan Peringkat</span>
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Kumpulkan XP dari setiap pelajaran dan misi harian. Klik nama untuk melihat profil!
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#DCE8F8]">
            <button
              type="button"
              onClick={() => setMode('total')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                mode === 'total'
                  ? 'bg-[#1E88E5] text-white'
                  : 'text-[#475569] hover:text-[#0F2342]'
              }`}
            >
              Total XP
            </button>
            <button
              type="button"
              onClick={() => setMode('weekly')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                mode === 'weekly'
                  ? 'bg-[#1E88E5] text-white'
                  : 'text-[#475569] hover:text-[#0F2342]'
              }`}
            >
              Mingguan
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#DCE8F8] rounded-3xl overflow-hidden">
          {loading ? (
            <div className="p-8 space-y-3">
              <div className="h-12 rounded-xl bg-[#F1F6FE] animate-pulse" />
              <div className="h-12 rounded-xl bg-[#F1F6FE] animate-pulse" />
              <div className="h-12 rounded-xl bg-[#F1F6FE] animate-pulse" />
            </div>
          ) : entries.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#64748B]">
              Belum ada data peringkat pembelajar.
            </div>
          ) : (
            <div className="divide-y divide-[#E2ECF9]">
              {entries.map((entry) => {
                const isMe = entry.userId === currentUserId;
                const displayXp = mode === 'weekly' ? entry.weeklyXp : entry.totalXp;
                return (
                  <Link
                    key={entry.userId}
                    to={`/u/${entry.userId}`}
                    className={`px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F8FBFF] transition-colors ${
                      isMe ? 'bg-[#EBF4FF]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-bold text-sm tabular-nums shrink-0 ${
                          entry.rank === 1
                            ? 'bg-[#FEF08A] text-[#A16207]'
                            : entry.rank === 2
                              ? 'bg-[#E2E8F0] text-[#334155]'
                              : entry.rank === 3
                                ? 'bg-[#FED7AA] text-[#9A3412]'
                                : 'bg-[#F8FBFF] text-[#64748B]'
                        }`}
                      >
                        {entry.rank <= 3 ? <Medal className="w-4 h-4" /> : entry.rank}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-base text-[#0F2342] truncate">
                          {entry.username} {isMe ? '(Kamu)' : ''}
                        </p>
                        <p className="text-xs text-[#64748B] tabular-nums">
                          Level {entry.level}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D97706] tabular-nums">
                        <Flame className="w-4 h-4 fill-[#F59E0B]" />
                        {entry.currentStreak}
                      </span>
                      <span className="font-mono font-extrabold text-sm text-[#1E88E5] tabular-nums w-20 text-right">
                        {displayXp} XP
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
