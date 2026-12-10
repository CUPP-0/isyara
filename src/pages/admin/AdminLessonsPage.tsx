import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface LessonRow {
  id: number;
  unitId: number;
  unitTitle: string | null;
  title: string;
  description: string;
  xpReward: number;
  sortOrder: number;
}

interface UnitOption {
  id: number;
  title: string;
}

export const AdminLessonsPage: React.FC = () => {
  const [items, setItems] = useState<LessonRow[]>([]);
  const [units, setUnits] = useState<UnitOption[]>([]);
  const [unitId, setUnitId] = useState<number>(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [xpReward, setXpReward] = useState(25);
  const [sortOrder, setSortOrder] = useState(1);

  const load = async () => {
    const [lRes, uRes] = await Promise.all([
      apiFetch<{ items: LessonRow[] }>('/api/admin/lessons'),
      apiFetch<{ items: UnitOption[] }>('/api/admin/units'),
    ]);
    setItems(lRes.items);
    setUnits(uRes.items);
    if (uRes.items[0] && !unitId) setUnitId(uRes.items[0].id);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/lessons', {
      method: 'POST',
      body: JSON.stringify({ unitId, title, description, xpReward, sortOrder }),
    });
    setTitle('');
    setDescription('');
    await load();
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/api/admin/lessons/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell title="Kelola Pelajaran (Lessons)">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5"
        >
          <h2 className="font-display font-bold text-base">Tambah Pelajaran</h2>
          <select
            value={unitId}
            onChange={(e) => setUnitId(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Judul pelajaran"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <textarea
            placeholder="Deskripsi pelajaran"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[#64748B]">Hadiah XP</label>
              <input
                type="number"
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#64748B]">Urutan</label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            Simpan Pelajaran
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Judul Pelajaran</th>
                <th className="px-4 py-3 text-right">XP</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-xs text-[#64748B]">{l.unitTitle}</td>
                  <td className="px-4 py-3 font-semibold">{l.title}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{l.xpReward}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(l.id)}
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
