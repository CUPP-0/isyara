import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Backpack, BookOpen, Flame, Lock, Zap } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PublicHeader } from '../components/layout/PublicHeader';
import { ProfileBannerCard } from '../components/profile/CosmeticRenderer';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { EquippedCosmetics, ProfileSettingsData } from '../types/shop';

interface PublicProfileResponse {
  isPrivate: boolean;
  user: {
    id: number;
    username: string;
    avatarUrl?: string | null;
    createdAt?: string;
  };
  stats?: {
    totalXp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
  };
  settings?: ProfileSettingsData;
  equipped?: EquippedCosmetics;
  completedLessonsCount?: number;
  ownedItemsCount?: number;
  achievements?: {
    id: number;
    title: string;
    description: string;
    iconKey: string;
    unlockedAt: string;
  }[];
}

export const PublicProfilePage: React.FC = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [data, setData] = useState<PublicProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiFetch<PublicProfileResponse>(`/api/profile/public/${id}`)
      .then((res) => setData(res))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Profil tidak ditemukan.'),
      )
      .finally(() => setLoading(false));
  }, [id]);

  const content = loading ? (
    <div className="h-72 rounded-3xl bg-white border border-[#DCE8F8] animate-pulse" />
  ) : error || !data ? (
    <div className="bg-white border border-[#FECACA] rounded-3xl p-10 text-center space-y-3">
      <p className="font-display text-lg font-extrabold text-[#B91C1C]">
        {error || 'Profil pengguna tidak ditemukan.'}
      </p>
      <Link
        to={currentUser ? '/leaderboard' : '/'}
        className="inline-block px-4 py-2 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold"
      >
        Kembali
      </Link>
    </div>
  ) : data.isPrivate ? (
    <div className="max-w-xl mx-auto bg-white border border-[#DCE8F8] rounded-3xl p-10 text-center space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] text-[#475569] flex items-center justify-center mx-auto">
        <Lock className="w-6 h-6" />
      </div>
      <h1 className="font-display text-xl font-extrabold text-[#0F2342]">
        Profil {data.user.username} Bersifat Privat
      </h1>
      <p className="text-sm text-[#64748B]">
        Pemilik akun memilih untuk menyembunyikan detail kustomisasi profil dari publik.
      </p>
      <Link
        to={currentUser ? '/leaderboard' : '/'}
        className="inline-block px-4 py-2 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold"
      >
        Kembali ke Peringkat
      </Link>
    </div>
  ) : (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to={currentUser ? '/leaderboard' : '/'}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E88E5] hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{currentUser ? 'Kembali ke Papan Peringkat' : 'Kembali ke Beranda'}</span>
      </Link>

      {data.equipped && data.settings && data.stats && (
        <ProfileBannerCard
          username={data.user.username}
          level={data.stats.level}
          totalXp={data.stats.totalXp}
          currentStreak={data.stats.currentStreak}
          equipped={data.equipped}
          settings={data.settings}
        />
      )}

      {data.stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E88E5]">
              <Zap className="w-4 h-4" /> Total XP
            </div>
            <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
              {data.stats.totalXp}
            </p>
          </div>
          <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#D97706]">
              <Flame className="w-4 h-4" /> Streak Terbaik
            </div>
            <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
              {data.stats.longestStreak} hari
            </p>
          </div>
          <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
              <BookOpen className="w-4 h-4" /> Pelajaran Selesai
            </div>
            <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
              {data.completedLessonsCount ?? 0}
            </p>
          </div>
          <div className="bg-white border border-[#DCE8F8] rounded-3xl p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#7C3AED]">
              <Backpack className="w-4 h-4" /> Koleksi Item
            </div>
            <p className="font-mono text-2xl font-extrabold text-[#0F2342] mt-1 tabular-nums">
              {data.ownedItemsCount ?? 0}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white border border-[#DCE8F8] rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-extrabold text-[#0F2342] flex items-center gap-2">
          <Award className="w-5 h-5 text-[#EAB308]" />
          <span>Pencapaian yang Diraih ({data.achievements?.length ?? 0})</span>
        </h2>
        {!data.achievements || data.achievements.length === 0 ? (
          <p className="text-sm text-[#64748B]">Belum ada pencapaian terbuka.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.achievements.map((ach) => (
              <div
                key={ach.id}
                className="p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0]"
              >
                <p className="font-display font-extrabold text-sm text-[#15803D]">
                  {ach.title}
                </p>
                <p className="text-xs text-[#475569] mt-0.5">{ach.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (currentUser) {
    return <AppShell>{content}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-[#F8FBFF] text-[#0F2342]">
      <PublicHeader />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">{content}</main>
    </div>
  );
};
