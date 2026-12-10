import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Eraser,
  Globe,
  Lock,
  Paintbrush,
  RotateCcw,
  Save,
  ShoppingBag,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import {
  CosmeticThumb,
  ProfileBannerCard,
  RarityTag,
} from '../components/profile/CosmeticRenderer';
import { ProfileMusicPlayer } from '../components/profile/ProfileMusicPlayer';
import { useAuth, type UserStats } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type {
  EquippedCosmetics,
  InventoryItem,
  ProfileSettingsData,
} from '../types/shop';

const SLOT_TABS: Array<{ key: keyof EquippedCosmetics | 'bio_privacy'; label: string }> = [
  { key: 'avatar', label: 'Avatar' },
  { key: 'frame', label: 'Bingkai' },
  { key: 'background', label: 'Latar Profil' },
  { key: 'decoration', label: 'Dekorasi' },
  { key: 'effect', label: 'Efek Visual' },
  { key: 'music', label: 'Musik Profil' },
  { key: 'nameplate', label: 'Nameplate' },
  { key: 'badge', label: 'Lencana' },
  { key: 'bio_privacy', label: 'Bio & Privasi' },
];

export const ProfileCustomizePage: React.FC = () => {
  const { user, stats } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [savedEquipped, setSavedEquipped] = useState<EquippedCosmetics>({
    avatar: null,
    frame: null,
    background: null,
    decoration: null,
    effect: null,
    music: null,
    nameplate: null,
    badge: null,
  });
  const [draftEquipped, setDraftEquipped] = useState<EquippedCosmetics>(savedEquipped);

  const [savedSettings, setSavedSettings] = useState<ProfileSettingsData>({
    bio: '',
    isPublic: true,
    musicVolume: 65,
  });
  const [draftSettings, setDraftSettings] = useState<ProfileSettingsData>(savedSettings);

  const [activeTab, setActiveTab] = useState<keyof EquippedCosmetics | 'bio_privacy'>('avatar');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [liveStats, setLiveStats] = useState<UserStats | null>(null);

  const loadCustomization = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{
        inventory: InventoryItem[];
        equipped: EquippedCosmetics;
        settings: ProfileSettingsData;
        stats: UserStats | null;
      }>('/api/profile/customization');
      setInventory(res.inventory);
      setSavedEquipped(res.equipped);
      setDraftEquipped(res.equipped);
      setSavedSettings(res.settings);
      setDraftSettings(res.settings);
      setLiveStats(res.stats);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat kustomisasi profil.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomization();
  }, [loadCustomization]);

  const handleApplySlot = (slot: keyof EquippedCosmetics, item: InventoryItem | null) => {
    setMessage('');
    setError('');
    setDraftEquipped((prev) => ({
      ...prev,
      [slot]: item,
    }));
  };

  const handleReset = () => {
    setDraftEquipped(savedEquipped);
    setDraftSettings(savedSettings);
    setMessage('Pratinjau dikembalikan ke setelan terakhir yang tersimpan.');
    setError('');
  };

  const handleSaveChanges = async () => {
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await apiFetch<{
        equipped: EquippedCosmetics;
        settings: ProfileSettingsData;
      }>('/api/profile/customization', {
        method: 'PUT',
        body: JSON.stringify({
          avatarItemId: draftEquipped.avatar?.id ?? null,
          frameItemId: draftEquipped.frame?.id ?? null,
          backgroundItemId: draftEquipped.background?.id ?? null,
          decorationItemId: draftEquipped.decoration?.id ?? null,
          effectItemId: draftEquipped.effect?.id ?? null,
          musicItemId: draftEquipped.music?.id ?? null,
          nameplateItemId: draftEquipped.nameplate?.id ?? null,
          badgeItemId: draftEquipped.badge?.id ?? null,
          bio: draftSettings.bio,
          isPublic: draftSettings.isPublic,
          musicVolume: draftSettings.musicVolume,
        }),
      });
      setSavedEquipped(res.equipped);
      setDraftEquipped(res.equipped);
      setSavedSettings(res.settings);
      setDraftSettings(res.settings);
      setMessage('Kustomisasi profil berhasil disimpan!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan kustomisasi.');
    } finally {
      setSaving(false);
    }
  };

  const isDirty =
    JSON.stringify({
      a: draftEquipped.avatar?.id ?? null,
      f: draftEquipped.frame?.id ?? null,
      b: draftEquipped.background?.id ?? null,
      d: draftEquipped.decoration?.id ?? null,
      e: draftEquipped.effect?.id ?? null,
      m: draftEquipped.music?.id ?? null,
      n: draftEquipped.nameplate?.id ?? null,
      bg: draftEquipped.badge?.id ?? null,
      settings: draftSettings,
    }) !==
    JSON.stringify({
      a: savedEquipped.avatar?.id ?? null,
      f: savedEquipped.frame?.id ?? null,
      b: savedEquipped.background?.id ?? null,
      d: savedEquipped.decoration?.id ?? null,
      e: savedEquipped.effect?.id ?? null,
      m: savedEquipped.music?.id ?? null,
      n: savedEquipped.nameplate?.id ?? null,
      bg: savedEquipped.badge?.id ?? null,
      settings: savedSettings,
    });

  const displayStats = liveStats ?? stats;
  const slotItems =
    activeTab === 'bio_privacy'
      ? []
      : inventory.filter((item) => item.category === activeTab);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E88E5] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Profil</span>
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F2342] flex items-center gap-2.5">
              <Paintbrush className="w-7 h-7 text-[#1E88E5]" />
              <span>Kustomisasi Profil ISYARA</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!isDirty || saving}
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#DCE8F8] text-xs font-bold text-[#475569] hover:text-[#0F2342] disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveChanges}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold shadow-[0_3px_0_#1565C0] hover:bg-[#1565C0] disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </div>

        {message && (
          <div className="px-4 py-3 rounded-2xl bg-[#DCFCE7] border border-[#BBF7D0] text-xs font-bold text-[#15803D]">
            {message}
          </div>
        )}
        {error && (
          <div className="px-4 py-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-bold text-[#B91C1C]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-80 rounded-3xl bg-white border border-[#DCE8F8] animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Live Profile Preview */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#64748B]">
                  Pratinjau Langsung
                </span>
                {isDirty && (
                  <span className="text-xs font-bold text-[#D97706]">
                    Belum disimpan
                  </span>
                )}
              </div>

              <ProfileBannerCard
                username={user?.username ?? 'Pembelajar'}
                level={displayStats?.level ?? 1}
                totalXp={displayStats?.totalXp ?? 0}
                currentStreak={displayStats?.currentStreak ?? 0}
                equipped={draftEquipped}
                settings={draftSettings}
                onVolumeChange={(vol) =>
                  setDraftSettings((prev) => ({ ...prev, musicVolume: vol }))
                }
              />

              <div className="rounded-2xl bg-white border border-[#DCE8F8] p-4 text-xs text-[#475569] space-y-1.5">
                <p className="font-bold text-[#0F2342]">Slot Terpasang Saat Ini:</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                  <span>Avatar: {draftEquipped.avatar?.name ?? 'Default'}</span>
                  <span>Bingkai: {draftEquipped.frame?.name ?? 'Tidak ada'}</span>
                  <span>Latar: {draftEquipped.background?.name ?? 'Biru Bawaan'}</span>
                  <span>Dekorasi: {draftEquipped.decoration?.name ?? 'Tidak ada'}</span>
                  <span>Efek: {draftEquipped.effect?.name ?? 'Tidak ada'}</span>
                  <span>Musik: {draftEquipped.music?.name ?? 'Tidak ada'}</span>
                  <span>Nameplate: {draftEquipped.nameplate?.name ?? 'Tidak ada'}</span>
                  <span>Lencana: {draftEquipped.badge?.name ?? 'Tidak ada'}</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Customization Panel */}
            <div className="lg:col-span-7 bg-white border border-[#DCE8F8] rounded-3xl p-5 sm:p-6 space-y-5">
              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2 pb-4 border-b border-[#E2ECF9]">
                {SLOT_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                      activeTab === tab.key
                        ? 'bg-[#1E88E5] text-white'
                        : 'bg-[#F8FBFF] border border-[#E2ECF9] text-[#475569] hover:text-[#0F2342]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'bio_privacy' ? (
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-[#334155] mb-1.5">
                      Bio Profil (maks. 220 karakter)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={220}
                      value={draftSettings.bio}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({ ...prev, bio: e.target.value }))
                      }
                      placeholder="Ceritakan semangat belajarmu dalam komunitas BISINDO..."
                      className="w-full px-4 py-3 rounded-2xl border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#1E88E5]"
                    />
                    <p className="text-[11px] text-[#64748B] mt-1 text-right tabular-nums">
                      {draftSettings.bio.length}/220
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] p-4 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {draftSettings.isPublic ? (
                        <Globe className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                      ) : (
                        <Lock className="w-5 h-5 text-[#64748B] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-extrabold text-[#0F2342]">
                          {draftSettings.isPublic ? 'Profil Publik Aktif' : 'Profil Privat'}
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5">
                          {draftSettings.isPublic
                            ? 'Pembelajar lain di Papan Peringkat dapat melihat kartu profilmu.'
                            : 'Hanya kamu yang dapat melihat detail kustomisasi profil ini.'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftSettings((prev) => ({ ...prev, isPublic: !prev.isPublic }))
                      }
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap ${
                        draftSettings.isPublic
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#E2E8F0] text-[#334155]'
                      }`}
                    >
                      {draftSettings.isPublic ? 'Publik' : 'Privat'}
                    </button>
                  </div>

                  <div className="rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-[#0F2342]">
                      <span>Volume Default Musik Profil</span>
                      <span className="font-mono tabular-nums">{draftSettings.musicVolume}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draftSettings.musicVolume}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          musicVolume: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#1E88E5]"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-bold text-[#0F2342]">
                      Pilih dari koleksimu ({slotItems.length} item dimiliki)
                    </p>
                    <div className="flex items-center gap-2">
                      {draftEquipped[activeTab] && (
                        <button
                          type="button"
                          onClick={() => handleApplySlot(activeTab, null)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FEF2F2] text-[#DC2626] text-xs font-bold hover:bg-[#FEE2E2]"
                        >
                          <Eraser className="w-3.5 h-3.5" />
                          <span>Lepas Item</span>
                        </button>
                      )}
                      <Link
                        to="/shop"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EBF4FF] text-[#1E88E5] text-xs font-bold hover:bg-[#DBEAFE]"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Cari di Toko XP</span>
                      </Link>
                    </div>
                  </div>

                  {slotItems.length === 0 ? (
                    <div className="rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] p-8 text-center space-y-2">
                      <p className="font-display font-bold text-[#0F2342]">
                        Kamu belum memiliki item di kategori ini
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Dapatkan item kategori ini di Toko XP dengan menukar XP belajarmu.
                      </p>
                      <Link
                        to="/shop"
                        className="inline-block mt-2 px-4 py-2 rounded-xl bg-[#1E88E5] text-white text-xs font-extrabold"
                      >
                        Buka Toko XP
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {slotItems.map((item) => {
                        const isSelected = draftEquipped[activeTab]?.id === item.id;
                        return (
                          <div
                            key={item.id}
                            className={`rounded-2xl p-3.5 border-2 transition-colors flex flex-col justify-between gap-3 ${
                              isSelected
                                ? 'border-[#1E88E5] bg-[#F8FBFF]'
                                : 'border-[#E2ECF9] bg-white hover:border-[#93C5FD]'
                            }`}
                          >
                            <div className="space-y-2.5">
                              <CosmeticThumb item={item} />
                              <div className="flex items-center justify-between gap-2">
                                <RarityTag rarity={item.rarity} />
                                {isSelected && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1E88E5]">
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Terpasang</span>
                                  </span>
                                )}
                              </div>
                              <p className="font-display font-extrabold text-base text-[#0F2342]">
                                {item.name}
                              </p>
                              {item.category === 'music' && (
                                <ProfileMusicPlayer
                                  musicItem={item}
                                  volume={draftSettings.musicVolume}
                                  compact
                                />
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleApplySlot(activeTab, isSelected ? null : item)
                              }
                              className={`w-full py-2 rounded-xl text-xs font-extrabold ${
                                isSelected
                                  ? 'bg-[#E2E8F0] text-[#334155]'
                                  : 'bg-[#1E88E5] text-white hover:bg-[#1565C0]'
                              }`}
                            >
                              {isSelected ? 'Lepas dari Pratinjau' : 'Terapkan ke Pratinjau'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};
