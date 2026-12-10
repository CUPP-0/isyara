import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface AchievementRow {
  id: number;
  code: string;
  title: string;
  description: string;
  ruleType: string;
  ruleTarget: number;
  xpBonus: number;
}

export const AdminAchievementsPage: React.FC = () => {
  const [items, setItems] = useState<AchievementRow[]>([]);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ruleType, setRuleType] = useState('lessons_completed');
  const [ruleTarget, setRuleTarget] = useState(5);
  const [xpBonus, setXpBonus] = useState(40);

  const load = async () => {
    const res = await apiFetch<{ items: AchievementRow[] }>('/api/admin/achievements');
    setItems(res.items);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/achievements', {
      method: 'POST',
      body: JSON.stringify({ code, title, description, ruleType, ruleTarget, xpBonus }),
    });
    setCode('');
    setTitle('');
    setDescription('');
    await load();
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/api/admin/achievements/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell title="Kelola Pencapaian">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5"
        >
          <h2 className="font-display font-bold text-base">Tambah Pencapaian</h2>
          <input
            type="text"
            required
            placeholder="Kode (mis. master_5_lessons)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Judul pencapaian"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <textarea
            required
            placeholder="Deskripsi pencapaian"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <select
            value={ruleType}
            onChange={(e) => setRuleType(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          >
            <option value="lessons_completed">Jumlah Pelajaran Selesai</option>
            <option value="perfect_lessons">Skor Sempurna</option>
            <option value="streak">Streak Harian</option>
            <option value="total_xp">Total XP</option>
            <option value="units_completed">Unit Selesai</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[#64748B]">Target</label>
              <input
                type="number"
                value={ruleTarget}
                onChange={(e) => setRuleTarget(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#64748B]">Bonus XP</label>
              <input
                type="number"
                value={xpBonus}
                onChange={(e) => setXpBonus(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            Simpan Pencapaian
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Aturan</th>
                <th className="px-4 py-3 text-right">Bonus XP</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-semibold">{a.title}</td>
                  <td className="px-4 py-3 text-xs text-[#475569]">
                    {a.ruleType} ≥ {a.ruleTarget}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">+{a.xpBonus}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(a.id)}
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
