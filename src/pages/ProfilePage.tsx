import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Backpack,
  ExternalLink,
  Flame,
  Heart,
  Paintbrush,
  Save,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { OtterMascot3D } from '../components/mascot/OtterMascot3D';
import { ProfileBannerCard } from '../components/profile/CosmeticRenderer';
import { useAuth, type AuthUser, type UserStats } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type {
  EquippedCosmetics,
  ProfileSettingsData,
  XpTransactionItem,
} from '../types/shop';

interface ProfileResponse {
  user: AuthUser;
  stats: UserStats;
  completedLessonsCount: number;
  ownedItemsCount: number;
  equipped: EquippedCosmetics;
  settings: ProfileSettingsData;
  recentLogs: {
    id: number;
    action: string;
    details: string;
    createdAt: string;
  }[];
  recentTransactions: XpTransactionItem[];
  achievements: {
    id: number;
    title: string;
    unlocked: boolean;
  }[];
}

export const ProfilePage: React.FC = () => {
  const { refreshMe } = useAuth();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [username, setUsername] = useState('');
  const [dailyGoalXp, setDailyGoalXp] = useState(50);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [historyTab, setHistoryTab] = useState<'transactions' | 'activity'>('transactions');

  useEffect(() => {
    apiFetch<ProfileResponse>('/api/profile').then((res) => {
      setData(res);
      setUsername(res.user.username);
      setDailyGoalXp(res.user.dailyGoalXp);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await apiFetch('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ username, dailyGoalXp }),
      });
      await refreshMe();
      const updated = await apiFetch<ProfileResponse>('/api/profile');
      setData(updated);
      setMessage('Profil berhasil diperbarui.');
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      {!data ? (
        <div className="h-64 rounded-3xl bg-white border border-[#DCE8F8] animate-pulse" />
      ) : (
        <div className="space-y-6">
          {/* Customized Discord-inspired Profile Showcase */}
          <ProfileBannerCard
            username={data.user.username}
            level={data.stats.level}
            totalXp={data.stats.totalXp}
            currentStreak={data.stats.currentStreak}
            equipped={data.equipped}
            settings={data.settings}
            actionsSlot={
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/profile/customize"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-[#0F2342] text-xs font-extrabold shadow-sm hover:bg-[#F8FBFF] whitespace-nowrap"
                >
                  <Paintbrush className="w-3.5 h-3.5 text-[#1E88E5]" />
                  <span>Kustomisasi Profil</span>
                </Link>
                <Link
                  to={`/u/${data.user.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/30 text-white text-xs font-bold hover:bg-black/45 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Profil Publik</span>
                </Link>
              </div>
            }
          />

          {/* XP Economy & Quick Links */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E88E5]">
                <Zap className="w-4 h-4" /> XP Tersedia
              </div>
              <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
                {data.stats.availableXp} XP
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E88E5] hover:underline mt-1"
              >
                <ShoppingBag className="w-3 h-3" /> Belanja di Toko XP
              </Link>
            </div>

            <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
                <Zap className="w-4 h-4" /> Total Diperoleh
              </div>
              <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
                {data.stats.totalXp} XP
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                Menentukan Level & Peringkat
              </p>
            </div>

            <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#D97706]">
                <ShoppingBag className="w-4 h-4" /> Total Dibelanjakan
              </div>
              <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
                {data.stats.totalXpSpent} XP
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                {data.ownedItemsCount} item dimiliki
              </p>
            </div>

            <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4 flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#7C3AED]">
                <Backpack className="w-4 h-4" /> Koleksi Kosmetik
              </div>
              <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
                {data.ownedItemsCount} Item
              </p>
              <Link
                to="/inventory"
                className="text-[11px] font-bold text-[#1E88E5] hover:underline mt-1"
              >
                Kelola Koleksi →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Mascot & Learning Stats */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#DCE8F8] rounded-3xl p-6 text-center space-y-4">
                <div className="bg-[#EBF4FF] rounded-2xl">
                  <OtterMascot3D mood="idle" height={180} interactive={false} />
                </div>
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#0F2342]">
                    {data.user.username}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">{data.user.email}</p>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-left pt-1">
                  <div className="p-3 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#D97706]">
                      <Flame className="w-3.5 h-3.5" /> Streak
                    </div>
                    <p className="font-mono text-lg font-extrabold text-[#0F2342] mt-1 tabular-nums">
                      {data.stats.longestStreak} hr
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0]">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#16A34A]">
                      <Award className="w-3.5 h-3.5" /> Selesai
                    </div>
                    <p className="font-mono text-lg font-extrabold text-[#0F2342] mt-1 tabular-nums">
                      {data.completedLessonsCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#DC2626]">
                      <Heart className="w-3.5 h-3.5" /> Hati
                    </div>
                    <p className="font-mono text-lg font-extrabold text-[#0F2342] mt-1 tabular-nums">
                      {data.stats.hearts}/{data.stats.maxHearts}
                    </p>
                  </div>
                </div>
              </div>

              {/* Unlocked Achievements Preview */}
              <div className="bg-white border border-[#DCE8F8] rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-base text-[#0F2342]">
                    Pencapaian Terbuka
                  </h3>
                  <Link
                    to="/achievements"
                    className="text-xs font-bold text-[#1E88E5] hover:underline"
                  >
                    Semua
                  </Link>
                </div>
                <div className="space-y-2">
                  {data.achievements
                    .filter((a) => a.unlocked)
                    .slice(0, 4)
                    .map((a) => (
                      <div
                        key={a.id}
                        className="px-3 py-2 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-xs font-bold text-[#15803D] flex items-center gap-2"
                      >
                        <Award className="w-4 h-4 shrink-0" />
                        <span>{a.title}</span>
                      </div>
                    ))}
                  {data.achievements.filter((a) => a.unlocked).length === 0 && (
                    <p className="text-xs text-[#64748B]">
                      Selesaikan pelajaran pertamamu untuk membuka pencapaian.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Account Settings + XP Transaction Ledger */}
            <div className="lg:col-span-7 space-y-6">
              <form
                onSubmit={handleSave}
                className="bg-white border border-[#DCE8F8] rounded-3xl p-6 space-y-4"
              >
                <h2 className="font-display text-xl font-extrabold text-[#0F2342]">
                  Pengaturan Akun & Target Harian
                </h2>
                {message && (
                  <p className="text-xs font-bold text-[#16A34A] bg-[#DCFCE7] px-3 py-2 rounded-xl">
                    {message}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1.5">
                    Nama Tampilan
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#1E88E5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#334155] mb-1.5">
                    Target XP Harian
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[30, 50, 100, 150].map((goal) => (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => setDailyGoalXp(goal)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold tabular-nums border ${
                          dailyGoalXp === goal
                            ? 'bg-[#1E88E5] border-[#1E88E5] text-white'
                            : 'bg-white border-[#DCE8F8] text-[#334155]'
                        }`}
                      >
                        {goal} XP / hari
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold hover:bg-[#1565C0]"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </button>
              </form>

              {/* Tabbed Ledger: XP Transactions / Activity Logs */}
              <div className="bg-white border border-[#DCE8F8] rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-extrabold text-[#0F2342]">
                    Riwayat XP & Aktivitas
                  </h2>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F8FBFF] border border-[#E2ECF9]">
                    <button
                      type="button"
                      onClick={() => setHistoryTab('transactions')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        historyTab === 'transactions'
                          ? 'bg-[#1E88E5] text-white'
                          : 'text-[#475569]'
                      }`}
                    >
                      Transaksi XP
                    </button>
                    <button
                      type="button"
                      onClick={() => setHistoryTab('activity')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        historyTab === 'activity'
                          ? 'bg-[#1E88E5] text-white'
                          : 'text-[#475569]'
                      }`}
                    >
                      Aktivitas
                    </button>
                  </div>
                </div>

                {historyTab === 'transactions' ? (
                  data.recentTransactions.length === 0 ? (
                    <p className="text-sm text-[#64748B]">Belum ada transaksi XP tercatat.</p>
                  ) : (
                    <div className="divide-y divide-[#E2ECF9]">
                      {data.recentTransactions.map((tx) => {
                        const isSpend = tx.amount < 0 || tx.transactionType === 'spend';
                        return (
                          <div
                            key={tx.id}
                            className="py-3 flex items-center justify-between gap-4 text-sm"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0F2342] truncate">
                                {tx.description || tx.source}
                              </p>
                              <p className="text-[11px] text-[#64748B]">
                                {new Date(tx.createdAt).toLocaleDateString('id-ID')}
                              </p>
                            </div>
                            <span
                              className={`font-mono font-extrabold text-sm tabular-nums shrink-0 ${
                                isSpend ? 'text-[#DC2626]' : 'text-[#16A34A]'
                              }`}
                            >
                              {tx.amount > 0 ? `+${tx.amount}` : tx.amount} XP
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : data.recentLogs.length === 0 ? (
                  <p className="text-sm text-[#64748B]">Belum ada aktivitas tercatat.</p>
                ) : (
                  <div className="divide-y divide-[#E2ECF9]">
                    {data.recentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="py-3 flex items-center justify-between gap-4 text-sm"
                      >
                        <span className="text-[#0F2342]">{log.details}</span>
                        <span className="font-mono text-xs text-[#64748B] shrink-0 tabular-nums">
                          {new Date(log.createdAt).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
