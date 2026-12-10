import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface UnitRow {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  accentColor: string;
  sortOrder: number;
}

export const AdminUnitsPage: React.FC = () => {
  const [items, setItems] = useState<UnitRow[]>([]);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('blue');
  const [sortOrder, setSortOrder] = useState(1);

  const load = async () => {
    const res = await apiFetch<{ items: UnitRow[] }>('/api/admin/units');
    setItems(res.items);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/units', {
      method: 'POST',
      body: JSON.stringify({ title, subtitle, description, accentColor, sortOrder }),
    });
    setTitle('');
    setSubtitle('');
    setDescription('');
    await load();
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/api/admin/units/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell title="Kelola Unit Belajar">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5"
        >
          <h2 className="font-display font-bold text-base">Tambah Unit Baru</h2>
          <input
            type="text"
            required
            placeholder="Judul unit"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="text"
            placeholder="Subjudul"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <textarea
            placeholder="Deskripsi unit"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            >
              <option value="blue">Biru</option>
              <option value="green">Hijau</option>
              <option value="yellow">Kuning</option>
            </select>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="px-3 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            Simpan Unit
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Subjudul</th>
                <th className="px-4 py-3 text-right">Urutan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold">{u.title}</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">{u.subtitle}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{u.sortOrder}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(u.id)}
                      className="p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
};
