import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Crown, Flame, Lock, Sparkles, Trophy, Zap } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { apiFetch } from '../lib/api';

interface AchievementItem {
  id: number;
  code: string;
  title: string;
  description: string;
  iconKey: string;
  xpBonus: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export const AchievementsPage: React.FC = () => {
  const [items, setItems] = useState<AchievementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ items: AchievementItem[] }>('/api/achievements')
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, []);

  const renderIcon = (key: string) => {
    if (key === 'flame') return <Flame className="w-6 h-6" />;
    if (key === 'crown') return <Crown className="w-6 h-6" />;
    if (key === 'zap') return <Zap className="w-6 h-6" />;
    if (key === 'trophy') return <Trophy className="w-6 h-6" />;
    if (key === 'sparkles') return <Sparkles className="w-6 h-6" />;
    return <Award className="w-6 h-6" />;
  };

  const unlockedCount = items.filter((i) => i.unlocked).length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342]">
              Pencapaian & Lencana
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Terbuka otomatis saat kamu menyelesaikan tantangan belajar BISINDO.
            </p>
          </div>
          <p className="font-mono text-sm font-bold text-[#1E88E5] tabular-nums">
            {unlockedCount} / {items.length} Terbuka
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="h-36 rounded-2xl bg-white border border-[#DCE8F8] animate-pulse" />
            <div className="h-36 rounded-2xl bg-white border border-[#DCE8F8] animate-pulse" />
            <div className="h-36 rounded-2xl bg-white border border-[#DCE8F8] animate-pulse" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((ach) => (
              <div
                key={ach.id}
                className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 ${
                  ach.unlocked
                    ? 'bg-white border-[#86EFAC]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-80'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      ach.unlocked
                        ? 'bg-[#DCFCE7] text-[#16A34A]'
                        : 'bg-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {ach.unlocked ? renderIcon(ach.iconKey) : <Lock className="w-5 h-5" />}
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-base text-[#0F2342]">
                      {ach.title}
                    </h2>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E2ECF9] text-xs font-bold">
                  <span className="font-mono text-[#CA8A04] tabular-nums">
                    +{ach.xpBonus} XP Bonus
                  </span>
                  {ach.unlocked ? (
                    <span className="inline-flex items-center gap-1 text-[#16A34A]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tercapai
                    </span>
                  ) : (
                    <span className="text-[#64748B]">Belum terbuka</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};
