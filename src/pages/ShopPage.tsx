import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Backpack,
  CheckCircle2,
  Eye,
  Paintbrush,
  Search,
  ShoppingBag,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CosmeticThumb, RarityTag } from '../components/profile/CosmeticRenderer';
import { ProfileMusicPlayer } from '../components/profile/ProfileMusicPlayer';
import { useAuth, type UserStats } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { CATEGORY_LABELS, type ShopItem } from '../types/shop';

const SHOP_TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'avatar', label: 'Avatar' },
  { key: 'frame', label: 'Bingkai' },
  { key: 'background', label: 'Latar Profil' },
  { key: 'decoration', label: 'Dekorasi' },
  { key: 'effect', label: 'Efek Visual' },
  { key: 'music', label: 'Musik Profil' },
  { key: 'nameplates_badges', label: 'Nameplate & Lencana' },
];

export const ShopPage: React.FC = () => {
  const { stats, setStatsLocal, refreshMe } = useAuth();
  const [items, setItems] = useState<ShopItem[]>([]);
  const [featuredItems, setFeaturedItems] = useState<ShopItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [rarity, setRarity] = useState('all');
  const [ownership, setOwnership] = useState('all');
  const [sort, setSort] = useState('featured');

  const [previewItem, setPreviewItem] = useState<ShopItem | null>(null);
  const [confirmItem, setConfirmItem] = useState<ShopItem | null>(null);
  const [purchasedItem, setPurchasedItem] = useState<ShopItem | null>(null);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState('');

  const loadShop = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (category !== 'all') params.set('category', category);
      if (rarity !== 'all') params.set('rarity', rarity);
      if (ownership !== 'all') params.set('ownership', ownership);
      if (sort !== 'featured') params.set('sort', sort);

      const res = await apiFetch<{
        items: ShopItem[];
        featuredItems: ShopItem[];
        stats: UserStats | null;
      }>(`/api/shop?${params.toString()}`);

      setItems(res.items);
      setFeaturedItems(res.featuredItems);
      if (res.stats) setStatsLocal(res.stats);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat katalog Toko XP.');
    } finally {
      setLoading(false);
    }
  }, [search, category, rarity, ownership, sort, setStatsLocal]);

  useEffect(() => {
    loadShop();
  }, [loadShop]);

  const handleConfirmPurchase = async () => {
    if (!confirmItem) return;
    setBuying(true);
    setBuyError('');
    try {
      const res = await apiFetch<{ item: ShopItem; stats: UserStats }>('/api/shop/purchase', {
        method: 'POST',
        body: JSON.stringify({ itemId: confirmItem.id }),
      });
      setStatsLocal(res.stats);
      setPurchasedItem(res.item);
      setConfirmItem(null);
      setPreviewItem(null);
      await loadShop();
      await refreshMe();
    } catch (err: unknown) {
      setBuyError(err instanceof Error ? err.message : 'Pembelian gagal.');
    } finally {
      setBuying(false);
    }
  };

  const availableXp = stats?.availableXp ?? 0;
  const totalXp = stats?.totalXp ?? 0;
  const totalXpSpent = stats?.totalXpSpent ?? 0;
  const spotlight = featuredItems[0] ?? null;

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Top XP Balance Hero */}
        <section className="rounded-3xl bg-white border border-[#DCE8F8] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#1E88E5] uppercase tracking-wider">
              <ShoppingBag className="w-4 h-4" />
              <span>ISYARA XP Shop</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342] mt-1">
              Toko Kosmetik Profil
            </h1>
            <p className="text-sm text-[#475569] mt-1 max-w-xl">
              Tukarkan XP hasil belajarmu menjadi avatar lucu, bingkai bercahaya, latar belakang,
              efek visual, dan musik profil. Total XP untuk peringkat tetap utuh!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-[#EBF4FF] border border-[#BFDBFE]">
              <p className="text-[11px] font-bold text-[#1D4ED8]">XP Tersedia</p>
              <p className="font-mono text-xl font-extrabold text-[#0F2342] tabular-nums mt-0.5 flex items-center gap-1">
                <Zap className="w-4 h-4 text-[#1E88E5] fill-[#38BDF8]" />
                {availableXp}
              </p>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9]">
              <p className="text-[11px] font-bold text-[#64748B]">Total Diperoleh</p>
              <p className="font-mono text-xl font-extrabold text-[#0F2342] tabular-nums mt-0.5">
                {totalXp}
              </p>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
              <p className="text-[11px] font-bold text-[#B45309]">Dibelanjakan</p>
              <p className="font-mono text-xl font-extrabold text-[#0F2342] tabular-nums mt-0.5">
                {totalXpSpent}
              </p>
            </div>
          </div>
        </section>

        {/* Quick Navigation Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/profile/customize"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold hover:bg-[#1565C0] whitespace-nowrap"
            >
              <Paintbrush className="w-4 h-4" />
              <span>Kustomisasi Profil</span>
            </Link>
            <Link
              to="/inventory"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#DCE8F8] text-[#0F2342] text-xs font-bold hover:bg-[#F8FBFF] whitespace-nowrap"
            >
              <Backpack className="w-4 h-4 text-[#1E88E5]" />
              <span>Lihat Koleksi Saya</span>
            </Link>
          </div>
        </div>

        {/* Featured Item Spotlight */}
        {spotlight && category === 'all' && !search && (
          <section className="rounded-3xl bg-[#0F2342] text-white p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-4">
              <CosmeticThumb item={spotlight} />
            </div>
            <div className="md:col-span-8 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#FACC15]">
                <Sparkles className="w-4 h-4" />
                <span>ITEM UNGGULAN MINGGU INI</span>
                {spotlight.isLimited && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FDA4AF]">EDISI TERBATAS</span>
                  </>
                )}
              </div>
              <h2 className="font-display text-2xl font-extrabold">{spotlight.name}</h2>
              <p className="text-sm text-white/80 leading-relaxed">{spotlight.description}</p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <RarityTag rarity={spotlight.rarity} />
                {spotlight.owned ? (
                  <Link
                    to="/profile/customize"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#22C55E] text-white text-xs font-extrabold"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Sudah Dimiliki · Pasang</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setBuyError('');
                      setConfirmItem(spotlight);
                    }}
                    disabled={availableXp < spotlight.priceXp}
                    className="px-5 py-2.5 rounded-xl bg-[#FACC15] text-[#0F2342] text-xs font-extrabold hover:bg-[#FDE047] disabled:opacity-50 whitespace-nowrap tabular-nums"
                  >
                    {availableXp >= spotlight.priceXp
                      ? `Beli Sekarang · ${spotlight.priceXp} XP`
                      : `Butuh ${spotlight.priceXp} XP (Kurang ${spotlight.priceXp - availableXp} XP)`}
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Filter & Search Bar */}
        <section className="bg-white border border-[#DCE8F8] rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {SHOP_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategory(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  category === tab.key
                    ? 'bg-[#1E88E5] text-white'
                    : 'bg-[#F8FBFF] border border-[#E2ECF9] text-[#475569] hover:text-[#0F2342]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari item kosmetik..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#1E88E5]"
              />
            </div>

            <select
              value={rarity}
              onChange={(e) => setRarity(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:border-[#1E88E5]"
            >
              <option value="all">Semua Rarity</option>
              <option value="common">Common</option>
              <option value="rare">Rare</option>
              <option value="epic">Epic</option>
              <option value="legendary">Legendary</option>
              <option value="mythic">Mythic</option>
            </select>

            <select
              value={ownership}
              onChange={(e) => setOwnership(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:border-[#1E88E5]"
            >
              <option value="all">Semua Kepemilikan</option>
              <option value="unowned">Belum Dimiliki</option>
              <option value="owned">Sudah Dimiliki</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:border-[#1E88E5]"
            >
              <option value="featured">Urutkan: Unggulan</option>
              <option value="price_asc">Harga Termurah</option>
              <option value="price_desc">Harga Termahal</option>
              <option value="rarity">Rarity Tertinggi</option>
              <option value="newest">Terbaru</option>
            </select>
          </div>
        </section>

        {/* Catalog Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-72 rounded-3xl bg-white border border-[#DCE8F8] animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-6 rounded-3xl bg-white border border-[#FECACA] text-center space-y-3">
            <p className="font-bold text-[#B91C1C]">{error}</p>
            <button
              type="button"
              onClick={loadShop}
              className="px-4 py-2 rounded-xl bg-[#1E88E5] text-white text-sm font-bold"
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 rounded-3xl bg-white border border-[#DCE8F8] text-center space-y-2">
            <p className="font-display font-bold text-lg text-[#0F2342]">
              Tidak ada item yang cocok dengan filter
            </p>
            <p className="text-sm text-[#64748B]">
              Ubah kategori atau kata kunci pencarian untuk melihat item lain.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => {
              const affordable = availableXp >= item.priceXp;
              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#DCE8F8] rounded-3xl p-4 flex flex-col justify-between gap-4 hover:border-[#93C5FD] transition-colors"
                >
                  <div className="space-y-3">
                    <div className="relative">
                      <CosmeticThumb item={item} />
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        aria-label={`Pratinjau ${item.name}`}
                        className="absolute top-2.5 right-2.5 p-2 rounded-xl bg-white/90 border border-[#E2ECF9] text-[#0F2342] hover:bg-white shadow-sm"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <RarityTag rarity={item.rarity} />
                      <span className="text-[11px] font-bold text-[#64748B]">
                        {CATEGORY_LABELS[item.category] ?? item.category}
                        {item.isLimited ? ' · Terbatas' : ''}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-extrabold text-[#0F2342]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#475569] mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {item.category === 'music' && (
                      <ProfileMusicPlayer musicItem={item} volume={65} compact />
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#E2ECF9] flex items-center justify-between gap-3">
                    <div className="font-mono font-extrabold text-sm text-[#1E88E5] tabular-nums">
                      {item.priceXp === 0 ? 'Gratis' : `${item.priceXp} XP`}
                    </div>

                    {item.owned ? (
                      <Link
                        to="/profile/customize"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-extrabold hover:bg-[#BBF7D0] whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Dimiliki · Pasang</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={!affordable}
                        onClick={() => {
                          setBuyError('');
                          setConfirmItem(item);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                          affordable
                            ? 'bg-[#1E88E5] text-white shadow-[0_3px_0_#1565C0] hover:bg-[#1565C0] active:translate-y-0.5 active:shadow-none'
                            : 'bg-[#F1F5F9] text-[#94A3B8] cursor-not-allowed'
                        }`}
                      >
                        {affordable ? 'Beli Item' : `Kurang ${item.priceXp - availableXp} XP`}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Large Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 border border-[#DCE8F8] shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <RarityTag rarity={previewItem.rarity} />
                  <span className="text-xs font-bold text-[#64748B]">
                    {CATEGORY_LABELS[previewItem.category] ?? previewItem.category}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#0F2342]">
                  {previewItem.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-2 rounded-xl hover:bg-[#F1F5F9] text-[#64748B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <CosmeticThumb item={previewItem} />
            <p className="text-sm text-[#475569] leading-relaxed">{previewItem.description}</p>

            {previewItem.category === 'music' && (
              <ProfileMusicPlayer musicItem={previewItem} volume={70} />
            )}

            <div className="pt-3 border-t border-[#E2ECF9] flex items-center justify-between gap-3">
              <span className="font-mono text-lg font-extrabold text-[#1E88E5] tabular-nums">
                {previewItem.priceXp === 0 ? 'Gratis' : `${previewItem.priceXp} XP`}
              </span>
              {previewItem.owned ? (
                <Link
                  to="/profile/customize"
                  className="px-5 py-2.5 rounded-xl bg-[#16A34A] text-white text-sm font-extrabold"
                >
                  Pasang di Profil
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={availableXp < previewItem.priceXp}
                  onClick={() => {
                    setBuyError('');
                    setConfirmItem(previewItem);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-extrabold disabled:opacity-50"
                >
                  {availableXp >= previewItem.priceXp ? 'Beli Sekarang' : 'XP Belum Cukup'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-[#DCE8F8] shadow-xl">
            <h2 className="font-display text-xl font-extrabold text-[#0F2342]">
              Konfirmasi Pembelian XP
            </h2>
            <CosmeticThumb item={confirmItem} />
            <div>
              <p className="font-display font-extrabold text-lg text-[#0F2342]">
                {confirmItem.name}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                {CATEGORY_LABELS[confirmItem.category] ?? confirmItem.category}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] p-4 space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#475569]">Saldo XP Saat Ini</span>
                <span className="font-mono font-bold text-[#0F2342]">{availableXp} XP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Harga Item</span>
                <span className="font-mono font-bold text-[#DC2626]">
                  -{confirmItem.priceXp} XP
                </span>
              </div>
              <div className="pt-2 border-t border-[#E2ECF9] flex justify-between font-extrabold">
                <span className="text-[#0F2342]">Sisa Saldo XP</span>
                <span className="font-mono text-[#1E88E5]">
                  {Math.max(0, availableXp - confirmItem.priceXp)} XP
                </span>
              </div>
            </div>

            {buyError && (
              <p className="text-xs font-bold text-[#B91C1C] bg-[#FEF2F2] px-3 py-2 rounded-xl">
                {buyError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                disabled={buying}
                onClick={() => setConfirmItem(null)}
                className="px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-bold text-[#475569]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={buying || availableXp < confirmItem.priceXp}
                onClick={handleConfirmPurchase}
                className="px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-extrabold hover:bg-[#1565C0] disabled:opacity-50"
              >
                {buying ? 'Memproses...' : 'Ya, Beli Item'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Success Celebration Modal */}
      {purchasedItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 border border-[#BBF7D0] shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#0F2342]">
                Pembelian Berhasil!
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                <span className="font-bold text-[#0F2342]">{purchasedItem.name}</span> sekarang
                resmi masuk ke koleksimu.
              </p>
            </div>
            <CosmeticThumb item={purchasedItem} />
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/profile/customize"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#1E88E5] text-white text-sm font-extrabold hover:bg-[#1565C0]"
              >
                Pasang di Profil
              </Link>
              <button
                type="button"
                onClick={() => setPurchasedItem(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-bold text-[#334155]"
              >
                Lanjut Belanja
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
