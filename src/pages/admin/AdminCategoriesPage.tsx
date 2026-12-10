import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { apiFetch } from '../../lib/api';

interface CategoryRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export const AdminCategoriesPage: React.FC = () => {
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState(1);
  const [error, setError] = useState('');

  const load = async () => {
    const res = await apiFetch<{ items: CategoryRow[] }>('/api/admin/categories');
    setItems(res.items);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name, slug, description, sortOrder }),
      });
      setName('');
      setSlug('');
      setDescription('');
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menambah kategori.');
    }
  };

  const handleDelete = async (id: number) => {
    await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell title="Kelola Kategori">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-base">Tambah Kategori</h2>
          {error && <p className="text-xs text-[#DC2626]">{error}</p>}
          <input
            type="text"
            required
            placeholder="Nama kategori"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug) {
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
              }
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Slug (contoh: angka-dasar)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <textarea
            placeholder="Deskripsi singkat"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
          >
            Simpan Kategori
          </button>
        </form>

        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3 text-right">Urutan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold">{item.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{item.slug}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums">{item.sortOrder}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-[#DC2626] hover:bg-[#FEF2F2] rounded-lg"
                      aria-label={`Hapus ${item.name}`}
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
