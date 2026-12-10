import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Backpack, CheckCircle2, Paintbrush, ShoppingBag, X } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { CosmeticThumb, RarityTag } from '../components/profile/CosmeticRenderer';
import { ProfileMusicPlayer } from '../components/profile/ProfileMusicPlayer';
import { apiFetch } from '../lib/api';
import {
  CATEGORY_LABELS,
  type EquippedCosmetics,
  type InventoryItem,
} from '../types/shop';

const SLOT_FIELD_BY_CATEGORY: Record<string, string> = {
  avatar: 'avatarItemId',
  frame: 'frameItemId',
  background: 'backgroundItemId',
  decoration: 'decorationItemId',
  effect: 'effectItemId',
  music: 'musicItemId',
  nameplate: 'nameplateItemId',
  badge: 'badgeItemId',
};

const INVENTORY_TABS = [
  'all',
  'avatar',
  'frame',
  'background',
  'decoration',
  'effect',
  'music',
  'nameplate',
  'badge',
];

export const InventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [equipped, setEquipped] = useState<EquippedCosmetics | null>(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState('');

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{
        inventory: InventoryItem[];
        equipped: EquippedCosmetics;
      }>('/api/inventory');
      setInventory(res.inventory);
      setEquipped(res.equipped);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const isItemEquipped = (item: InventoryItem): boolean => {
    if (!equipped) return false;
    const key = item.category as keyof EquippedCosmetics;
    return equipped[key]?.id === item.id;
  };

  const handleToggleEquip = async (item: InventoryItem) => {
    const field = SLOT_FIELD_BY_CATEGORY[item.category];
    if (!field) return;
    setBusyId(item.id);
    setToast('');
    try {
      const currentlyEquipped = isItemEquipped(item);
      const res = await apiFetch<{ equipped: EquippedCosmetics }>('/api/profile/customization', {
        method: 'PUT',
        body: JSON.stringify({
          [field]: currentlyEquipped ? null : item.id,
        }),
      });
      setEquipped(res.equipped);
      setToast(
        currentlyEquipped
          ? `${item.name} dilepas dari profil.`
          : `${item.name} berhasil dipasang di profil!`,
      );
    } catch (err: unknown) {
      setToast(err instanceof Error ? err.message : 'Gagal memperbarui item terpasang.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered =
    category === 'all' ? inventory : inventory.filter((i) => i.category === category);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342] inline-flex items-center gap-2.5">
              <Backpack className="w-7 h-7 text-[#1E88E5]" />
              <span>Koleksi Kosmetik Saya</span>
            </h1>
            <p className="text-sm text-[#475569] mt-1">
              Semua item yang kamu miliki tersimpan di sini. Pasang atau lepas kapan saja.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/profile/customize"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold hover:bg-[#1565C0]"
            >
              <Paintbrush className="w-4 h-4" />
              <span>Editor Kustomisasi</span>
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#DCE8F8] text-[#0F2342] text-xs font-bold"
            >
              <ShoppingBag className="w-4 h-4 text-[#1E88E5]" />
              <span>Ke Toko XP</span>
            </Link>
          </div>
        </div>

        {toast && (
          <div className="px-4 py-3 rounded-2xl bg-[#DCFCE7] border border-[#BBF7D0] text-xs font-bold text-[#15803D]">
            {toast}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {INVENTORY_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setCategory(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
                category === tab
                  ? 'bg-[#1E88E5] text-white'
                  : 'bg-white border border-[#DCE8F8] text-[#475569]'
              }`}
            >
              {CATEGORY_LABELS[tab] ?? tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-3xl bg-white border border-[#DCE8F8] animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#DCE8F8] rounded-3xl p-10 text-center space-y-3">
            <p className="font-display text-lg font-extrabold text-[#0F2342]">
              Belum ada item di kategori ini
            </p>
            <p className="text-sm text-[#64748B]">
              Kumpulkan XP dari pelajaran dan jelajahi Toko XP untuk menambah koleksimu.
            </p>
            <Link
              to="/shop"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold"
            >
              Jelajahi Toko XP
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => {
              const active = isItemEquipped(item);
              return (
                <article
                  key={item.inventoryId}
                  className={`bg-white rounded-3xl p-4 border-2 flex flex-col justify-between gap-4 ${
                    active ? 'border-[#1E88E5]' : 'border-[#DCE8F8]'
                  }`}
                >
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="w-full text-left"
                    >
                      <CosmeticThumb item={item} />
                    </button>

                    <div className="flex items-center justify-between gap-2">
                      <RarityTag rarity={item.rarity} />
                      <span className="text-[11px] font-bold text-[#64748B]">
                        {CATEGORY_LABELS[item.category] ?? item.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-lg font-extrabold text-[#0F2342]">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E2ECF9] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="text-xs font-bold text-[#1E88E5] hover:underline"
                    >
                      Detail
                    </button>

                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleEquip(item)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap ${
                        active
                          ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] hover:bg-[#FEE2E2]'
                          : 'bg-[#1E88E5] text-white hover:bg-[#1565C0]'
                      }`}
                    >
                      {active ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Lepas Item</span>
                        </>
                      ) : (
                        <span>Pasang di Profil</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-[#DCE8F8]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <RarityTag rarity={selectedItem.rarity} />
                <h2 className="font-display text-xl font-extrabold text-[#0F2342] mt-1">
                  {selectedItem.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-2 rounded-xl hover:bg-[#F1F5F9] text-[#64748B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <CosmeticThumb item={selectedItem} />
            <p className="text-sm text-[#475569]">{selectedItem.description}</p>
            {selectedItem.category === 'music' && (
              <ProfileMusicPlayer musicItem={selectedItem} volume={70} />
            )}
            <div className="rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] p-3 text-xs space-y-1 text-[#475569]">
              <p>
                Diperoleh pada:{' '}
                <span className="font-bold text-[#0F2342]">
                  {new Date(selectedItem.purchasedAt).toLocaleDateString('id-ID')}
                </span>
              </p>
              <p>
                Sumber:{' '}
                <span className="font-bold text-[#0F2342]">
                  {selectedItem.source === 'admin_grant'
                    ? 'Hadiah Admin'
                    : selectedItem.source === 'starter'
                      ? 'Item Bawaan'
                      : `Pembelian Toko (${selectedItem.purchasePriceXp} XP)`}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
