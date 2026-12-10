import React, { useCallback, useEffect, useState } from 'react';
import { Gift, Pencil, Plus, ShoppingBag, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '../../components/layout/AdminShell';
import { RarityTag } from '../../components/profile/CosmeticRenderer';
import { apiFetch } from '../../lib/api';
import { CATEGORY_LABELS, type ShopItem } from '../../types/shop';

interface AdminShopOverview {
  items: ShopItem[];
  users: { id: number; username: string; email: string }[];
  analytics: {
    totalItems: number;
    activeItems: number;
    totalPurchases: number;
    totalXpSpent: number;
    bestSeller: {
      itemId: number;
      name: string;
      category: string;
      soldCount: number;
    } | null;
  };
}

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  category: 'avatar',
  rarity: 'common',
  priceXp: 100,
  previewUrl: '',
  audioUrl: '',
  presetKey: 'default',
  isActive: true,
  isLimited: false,
  isFeatured: false,
};

export const AdminShopPage: React.FC = () => {
  const [data, setData] = useState<AdminShopOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Grant form
  const [grantUserId, setGrantUserId] = useState<string>('');
  const [grantItemId, setGrantItemId] = useState<string>('');
  const [granting, setGranting] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<AdminShopOverview>('/api/admin/shop');
      setData(res);
      if (res.users.length > 0 && !grantUserId) {
        setGrantUserId(String(res.users[0].id));
      }
      if (res.items.length > 0 && !grantItemId) {
        setGrantItemId(String(res.items[0].id));
      }
    } finally {
      setLoading(false);
    }
  }, [grantItemId, grantUserId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleUploadAsset = async (
    file: File,
    field: 'previewUrl' | 'audioUrl',
  ) => {
    setUploading(true);
    setError('');
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await apiFetch<{ url: string }>('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataBase64: base64 }),
      });
      setForm((prev) => ({ ...prev, [field]: res.url }));
      setFeedback(`File berhasil diunggah ke ${res.url}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah aset.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const payload = {
        ...form,
        previewUrl: form.previewUrl.trim() || null,
        audioUrl: form.audioUrl.trim() || null,
      };
      if (editingId) {
        await apiFetch(`/api/admin/shop/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setFeedback('Item Toko XP berhasil diperbarui.');
      } else {
        await apiFetch('/api/admin/shop', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback('Item baru berhasil ditambahkan ke Toko XP.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan item.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: ShopItem) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      slug: item.slug,
      description: item.description,
      category: item.category,
      rarity: item.rarity,
      priceXp: item.priceXp,
      previewUrl: item.previewUrl ?? '',
      audioUrl: item.audioUrl ?? '',
      presetKey: item.presetKey,
      isActive: item.isActive,
      isLimited: item.isLimited,
      isFeatured: item.isFeatured,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number) => {
    setError('');
    try {
      await apiFetch(`/api/admin/shop/${id}`, { method: 'DELETE' });
      setFeedback('Item Toko XP dihapus.');
      await loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus item.');
    }
  };

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantUserId || !grantItemId) return;
    setGranting(true);
    setError('');
    setFeedback('');
    try {
      const res = await apiFetch<{ targetUser: string; itemName: string }>(
        '/api/admin/shop/grant',
        {
          method: 'POST',
          body: JSON.stringify({
            targetUserId: Number(grantUserId),
            itemId: Number(grantItemId),
          }),
        },
      );
      setFeedback(`Berhasil menghadiahkan "${res.itemName}" ke ${res.targetUser}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menghadiahkan item.');
    } finally {
      setGranting(false);
    }
  };

  return (
    <AdminShell title="Manajemen Toko XP & Kosmetik">
      <div className="space-y-6">
        {/* Analytics */}
        {data && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
              <p className="text-xs font-bold text-[#64748B]">Total Item Toko</p>
              <p className="font-mono text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
                {data.analytics.totalItems}
              </p>
              <p className="text-[11px] text-[#16A34A] font-semibold mt-0.5 tabular-nums">
                {data.analytics.activeItems} aktif
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
              <p className="text-xs font-bold text-[#64748B]">Total Pembelian</p>
              <p className="font-mono text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
                {data.analytics.totalPurchases}
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
              <p className="text-xs font-bold text-[#64748B]">Total XP Terpakai</p>
              <p className="font-mono text-2xl font-extrabold text-[#1E88E5] mt-1 tabular-nums">
                {data.analytics.totalXpSpent} XP
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
              <p className="text-xs font-bold text-[#64748B]">Item Terlaris</p>
              <p className="font-display font-extrabold text-base text-[#0F172A] mt-1 truncate">
                {data.analytics.bestSeller?.name ?? 'Belum ada transaksi'}
              </p>
              {data.analytics.bestSeller && (
                <p className="text-[11px] text-[#64748B] tabular-nums">
                  Terjual {data.analytics.bestSeller.soldCount}x
                </p>
              )}
            </div>
          </div>
        )}

        {feedback && (
          <div className="px-4 py-3 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-xs font-bold text-[#15803D]">
            {feedback}
          </div>
        )}
        {error && (
          <div className="px-4 py-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-bold text-[#B91C1C]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create / Edit Item Form */}
          <form
            onSubmit={handleSubmitItem}
            className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-[#0F172A] flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#1E88E5]" />
                <span>{editingId ? 'Edit Item Kosmetik' : 'Tambah Item Kosmetik Baru'}</span>
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_FORM);
                  }}
                  className="text-xs font-bold text-[#64748B] hover:text-[#0F172A]"
                >
                  Batal Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Nama Item</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">
                  Slug Unik (opsional)
                </label>
                <input
                  type="text"
                  disabled={editingId !== null}
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="otomatis-dari-nama"
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm disabled:bg-[#F1F5F9]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Kategori</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white"
                >
                  <option value="avatar">Avatar</option>
                  <option value="frame">Bingkai Avatar</option>
                  <option value="background">Latar Profil</option>
                  <option value="decoration">Dekorasi</option>
                  <option value="effect">Efek Visual</option>
                  <option value="music">Musik Profil</option>
                  <option value="nameplate">Nameplate</option>
                  <option value="badge">Lencana</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Rarity</label>
                <select
                  value={form.rarity}
                  onChange={(e) => setForm({ ...form, rarity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white"
                >
                  <option value="common">Common</option>
                  <option value="rare">Rare</option>
                  <option value="epic">Epic</option>
                  <option value="legendary">Legendary</option>
                  <option value="mythic">Mythic</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">Harga (XP)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={form.priceXp}
                  onChange={(e) => setForm({ ...form, priceXp: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">Deskripsi</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">
                  Gambar Preview (URL / Upload)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.previewUrl}
                    onChange={(e) => setForm({ ...form, previewUrl: e.target.value })}
                    placeholder="/uploads/..."
                    className="flex-1 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#334155] cursor-pointer hover:bg-[#E2E8F0]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Pilih</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadAsset(f, 'previewUrl');
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#334155] mb-1">
                  Audio Musik (.mp3/.wav/.ogg)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.audioUrl}
                    onChange={(e) => setForm({ ...form, audioUrl: e.target.value })}
                    placeholder="/uploads/..."
                    className="flex-1 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                  />
                  <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#334155] cursor-pointer hover:bg-[#E2E8F0]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Pilih</span>
                    <input
                      type="file"
                      accept=".mp3,.wav,.ogg"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadAsset(f, 'audioUrl');
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1 text-xs font-bold text-[#334155]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Aktif di Toko</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Item Unggulan (Featured)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isLimited}
                  onChange={(e) => setForm({ ...form, isLimited: e.target.checked })}
                />
                <span>Edisi Terbatas</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold hover:bg-[#1565C0] disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>
                {saving
                  ? 'Menyimpan...'
                  : editingId
                    ? 'Simpan Perubahan Item'
                    : 'Tambah ke Toko XP'}
              </span>
            </button>
          </form>

          {/* Grant Free Item to User */}
          <form
            onSubmit={handleGrant}
            className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4"
          >
            <h2 className="font-display text-lg font-extrabold text-[#0F172A] flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#16A34A]" />
              <span>Hadiahkan Item Gratis</span>
            </h2>
            <p className="text-xs text-[#64748B]">
              Berikan item kosmetik ke akun pembelajar secara langsung sebagai penghargaan event
              atau kontribusi komunitas.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                Pilih Pengguna
              </label>
              <select
                value={grantUserId}
                onChange={(e) => setGrantUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white"
              >
                {(data?.users ?? []).map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1">
                Pilih Item Kosmetik
              </label>
              <select
                value={grantItemId}
                onChange={(e) => setGrantItemId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-sm bg-white"
              >
                {(data?.items ?? []).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({CATEGORY_LABELS[item.category] ?? item.category})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={granting}
              className="w-full py-2.5 rounded-xl bg-[#16A34A] text-white text-xs font-extrabold hover:bg-[#15803D] disabled:opacity-50"
            >
              {granting ? 'Mengirim Hadiah...' : 'Kirim Item ke Pengguna'}
            </button>
          </form>
        </div>

        {/* Shop Items Table */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="font-display font-extrabold text-base text-[#0F172A]">
              Daftar Katalog Kosmetik ({data?.items.length ?? 0})
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-sm text-[#64748B]">Memuat katalog...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8FAFC] text-xs font-bold text-[#475569] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Rarity</th>
                    <th className="px-4 py-3">Harga</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {(data?.items ?? []).map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#0F172A]">{item.name}</p>
                        <p className="text-xs text-[#64748B] truncate max-w-xs">
                          {item.description}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#334155]">
                        {CATEGORY_LABELS[item.category] ?? item.category}
                      </td>
                      <td className="px-4 py-3">
                        <RarityTag rarity={item.rarity} />
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-[#1E88E5] tabular-nums">
                        {item.priceXp} XP
                      </td>
                      <td className="px-4 py-3 text-xs font-bold">
                        <span
                          className={
                            item.isActive ? 'text-[#16A34A]' : 'text-[#94A3B8]'
                          }
                        >
                          {item.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                        {item.isFeatured && (
                          <span className="text-[#D97706]"> · Unggulan</span>
                        )}
                        {item.isLimited && (
                          <span className="text-[#BE123C]"> · Terbatas</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            className="p-1.5 rounded-lg text-[#1E88E5] hover:bg-[#EBF4FF]"
                            title="Edit Item"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2]"
                            title="Hapus Item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
};
