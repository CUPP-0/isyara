export type ShopCategory =
  | 'avatar'
  | 'frame'
  | 'background'
  | 'decoration'
  | 'effect'
  | 'music'
  | 'nameplate'
  | 'badge';

export type ShopRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface ShopItem {
  id: number;
  name: string;
  slug: string;
  description: string;
  category: ShopCategory | string;
  rarity: ShopRarity | string;
  priceXp: number;
  previewUrl: string | null;
  assetUrl: string | null;
  audioUrl: string | null;
  presetKey: string;
  metadataJson: string;
  isActive: boolean;
  isLimited: boolean;
  isFeatured: boolean;
  createdAt: string;
  owned?: boolean;
}

export interface InventoryItem extends ShopItem {
  inventoryId: number;
  purchasedAt: string;
  purchasePriceXp: number;
  source: string;
}

export interface EquippedCosmetics {
  avatar: ShopItem | null;
  frame: ShopItem | null;
  background: ShopItem | null;
  decoration: ShopItem | null;
  effect: ShopItem | null;
  music: ShopItem | null;
  nameplate: ShopItem | null;
  badge: ShopItem | null;
}

export interface ProfileSettingsData {
  bio: string;
  isPublic: boolean;
  musicVolume: number;
}

export interface XpTransactionItem {
  id: number;
  amount: number;
  transactionType: string;
  source: string;
  description: string;
  createdAt: string;
}

export const CATEGORY_LABELS: Record<string, string> = {
  all: 'Semua',
  avatar: 'Avatar',
  frame: 'Bingkai Avatar',
  background: 'Latar Profil',
  decoration: 'Dekorasi',
  effect: 'Efek Visual',
  music: 'Musik Profil',
  nameplate: 'Nameplate',
  badge: 'Lencana',
  nameplates_badges: 'Nameplate & Lencana',
};

export const RARITY_STYLE: Record<
  string,
  { label: string; color: string; softBg: string; border: string }
> = {
  common: {
    label: 'Common',
    color: '#475569',
    softBg: '#F1F5F9',
    border: '#CBD5E1',
  },
  rare: {
    label: 'Rare',
    color: '#1D4ED8',
    softBg: '#EFF6FF',
    border: '#93C5FD',
  },
  epic: {
    label: 'Epic',
    color: '#7C3AED',
    softBg: '#F5F3FF',
    border: '#C4B5FD',
  },
  legendary: {
    label: 'Legendary',
    color: '#B45309',
    softBg: '#FFFBEB',
    border: '#FCD34D',
  },
  mythic: {
    label: 'Mythic',
    color: '#BE123C',
    softBg: '#FFF1F2',
    border: '#FDA4AF',
  },
};

export function parseItemMetadata(raw: string | null | undefined): Record<string, unknown> {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}
