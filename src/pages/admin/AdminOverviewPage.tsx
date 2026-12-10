import React, { useEffect, useState } from 'react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface AdminStatsResponse {
  stats: {
    users: number;
    categories: number;
    units: number;
    lessons: number;
    vocabularies: number;
    achievements: number;
  };
  recentActivity: {
    id: number;
    action: string;
    details: string;
    createdAt: string;
    username: string | null;
  }[];
}

export const AdminOverviewPage: React.FC = () => {
  const [data, setData] = useState<AdminStatsResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<AdminStatsResponse>('/api/admin/stats')
      .then(setData)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Gagal memuat data admin.'),
      );
  }, []);

  return (
    <AdminShell title="Ringkasan Platform">
      {error && (
        <div className="p-4 rounded-xl bg-[#FEF2F2] text-[#B91C1C] text-sm mb-6">{error}</div>
      )}
      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Pengguna', val: data.stats.users },
              { label: 'Kategori', val: data.stats.categories },
              { label: 'Unit', val: data.stats.units },
              { label: 'Pelajaran', val: data.stats.lessons },
              { label: 'Kosakata', val: data.stats.vocabularies },
              { label: 'Pencapaian', val: data.stats.achievements },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-4"
              >
                <p className="text-xs font-semibold text-[#64748B]">{card.label}</p>
                <p className="font-mono text-2xl font-bold text-[#0F172A] mt-1 tabular-nums">
                  {card.val}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0]">
              <h2 className="font-display font-bold text-base text-[#0F172A]">
                Aktivitas Belajar Terbaru
              </h2>
            </div>
            {data.recentActivity.length === 0 ? (
              <p className="p-6 text-sm text-[#64748B]">Belum ada aktivitas tercatat.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {data.recentActivity.map((act) => (
                  <div
                    key={act.id}
                    className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[#0F172A]">
                        {act.username || 'Sistem'}
                      </span>
                      <span aria-hidden="true" className="mx-2 text-[#94A3B8]">·</span>
                      <span className="text-[#475569]">{act.details}</span>
                    </div>
                    <span className="font-mono text-xs text-[#64748B] tabular-nums shrink-0">
                      {new Date(act.createdAt).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
};
