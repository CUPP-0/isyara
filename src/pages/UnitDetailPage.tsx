import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Lock, Play } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { apiFetch } from '../lib/api';

interface UnitDetailResponse {
  unit: {
    id: number;
    title: string;
    subtitle: string;
    description: string;
    coverImage: string | null;
  };
  lessons: {
    id: number;
    title: string;
    description: string;
    xpReward: number;
    estimatedMinutes: number;
    isCompleted: boolean;
    isUnlocked: boolean;
    bestScore: number;
  }[];
}

export const UnitDetailPage: React.FC = () => {
  const { id } = useParams();
  const [data, setData] = useState<UnitDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    apiFetch<UnitDetailResponse>(`/api/learn/units/${id}`)
      .then(setData)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Gagal memuat unit.'),
      )
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <AppShell>
      <Link
        to="/learn"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#1E88E5] hover:underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Jalur Belajar</span>
      </Link>

      {loading ? (
        <div className="h-64 rounded-3xl bg-white border border-[#DCE8F8] animate-pulse" />
      ) : error ? (
        <div className="p-6 rounded-2xl bg-white border border-[#FECACA] text-[#B91C1C]">
          {error}
        </div>
      ) : data ? (
        <div className="space-y-6">
          <div className="rounded-3xl bg-white border border-[#DCE8F8] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {data.unit.coverImage && (
              <div className="md:col-span-4 rounded-2xl overflow-hidden aspect-[4/3] bg-[#F1F6FE]">
                <img
                  src={data.unit.coverImage}
                  alt={data.unit.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="md:col-span-8 space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342]">
                {data.unit.title}
              </h1>
              <p className="text-sm font-bold text-[#1E88E5]">{data.unit.subtitle}</p>
              <p className="text-sm text-[#475569] leading-relaxed">{data.unit.description}</p>
            </div>
          </div>

          <div className="space-y-4">
            {data.lessons.map((l, idx) => (
              <div
                key={l.id}
                className="p-5 rounded-2xl bg-white border border-[#DCE8F8] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-mono font-bold ${
                      l.isCompleted
                        ? 'bg-[#22C55E] text-white'
                        : l.isUnlocked
                          ? 'bg-[#1E88E5] text-white'
                          : 'bg-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {l.isCompleted ? <Check className="w-5 h-5" /> : l.isUnlocked ? idx + 1 : <Lock className="w-4 h-4" />}
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-lg text-[#0F2342]">{l.title}</h2>
                    <p className="text-xs text-[#475569]">{l.description}</p>
                    <p className="text-xs text-[#64748B] mt-1 tabular-nums">
                      +{l.xpReward} XP · {l.estimatedMinutes} menit
                    </p>
                  </div>
                </div>
                {l.isUnlocked ? (
                  <Link
                    to={`/lesson/${l.id}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-xs font-bold"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{l.isCompleted ? 'Ulangi Pelajaran' : 'Mulai Belajar'}</span>
                  </Link>
                ) : (
                  <span className="text-xs font-bold text-[#64748B]">Selesaikan pelajaran sebelumnya</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </AppShell>
  );
};
