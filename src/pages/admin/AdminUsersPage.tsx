import React, { useEffect, useState } from 'react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface UserRow {
  id: number;
  email: string;
  username: string;
  role: string;
  totalXp: number | null;
  currentStreak: number | null;
  createdAt: string;
}

export const AdminUsersPage: React.FC = () => {
  const [items, setItems] = useState<UserRow[]>([]);

  useEffect(() => {
    apiFetch<{ items: UserRow[] }>('/api/admin/users').then((res) => setItems(res.items));
  }, []);

  return (
    <AdminShell title="Daftar Pengguna">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-4 py-3 text-right">XP</th>
              <th className="px-4 py-3 text-right">Streak</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {items.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-semibold">{u.username}</td>
                <td className="px-4 py-3 text-xs text-[#475569]">{u.email}</td>
                <td className="px-4 py-3 text-xs font-bold">{u.role}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">{u.totalXp ?? 0}</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {u.currentStreak ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
};
