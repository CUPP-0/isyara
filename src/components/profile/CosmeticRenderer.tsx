import React from 'react';
import { Award, Cloud, Crown, Flame, Heart, Music, Sparkles, Star, Zap } from 'lucide-react';
import type { EquippedCosmetics, ProfileSettingsData, ShopItem } from '../../types/shop';
import { RARITY_STYLE, parseItemMetadata } from '../../types/shop';
import { ProfileMusicPlayer } from './ProfileMusicPlayer';

export const RarityTag: React.FC<{ rarity: string }> = ({ rarity }) => {
  const style = RARITY_STYLE[rarity] ?? RARITY_STYLE.common;
  return (
    <span
      className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border"
      style={{
        color: style.color,
        backgroundColor: style.softBg,
        borderColor: style.border,
      }}
    >
      {style.label}
    </span>
  );
};

export const AvatarIllustration: React.FC<{
  presetKey: string;
  imageUrl?: string | null;
  size?: number;
}> = ({ presetKey, imageUrl, size = 72 }) => {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt="Avatar pengguna"
        className="w-full h-full object-cover rounded-full"
      />
    );
  }

  // Expressive playful vector mascots crafted per presetKey
  if (presetKey === 'cute_cat') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} className="w-full h-full">
        <rect width="100" height="100" rx="50" fill="#FFF7ED" />
        <polygon points="22,42 30,18 46,34" fill="#FB923C" />
        <polygon points="78,42 70,18 54,34" fill="#FB923C" />
        <polygon points="27,37 32,24 41,34" fill="#FED7AA" />
        <polygon points="73,37 68,24 59,34" fill="#FED7AA" />
        <circle cx="50" cy="56" r="28" fill="#FB923C" />
        <ellipse cx="50" cy="64" rx="14" ry="10" fill="#FFEDD5" />
        <circle cx="39" cy="51" r="4" fill="#0F2342" />
        <circle cx="61" cy="51" r="4" fill="#0F2342" />
        <circle cx="40.5" cy="49.5" r="1.4" fill="#FFFFFF" />
        <circle cx="62.5" cy="49.5" r="1.4" fill="#FFFFFF" />
        <polygon points="47,59 53,59 50,63" fill="#EA580C" />
        <path d="M44 66 Q50 71 56 66" stroke="#7C2D12" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (presetKey === 'panda') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} className="w-full h-full">
        <rect width="100" height="100" rx="50" fill="#F0FDF4" />
        <circle cx="28" cy="30" r="11" fill="#1E293B" />
        <circle cx="72" cy="30" r="11" fill="#1E293B" />
        <circle cx="50" cy="56" r="28" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
        <ellipse cx="38" cy="51" rx="8" ry="10" transform="rotate(-14 38 51)" fill="#1E293B" />
        <ellipse cx="62" cy="51" rx="8" ry="10" transform="rotate(14 62 51)" fill="#1E293B" />
        <circle cx="39" cy="50" r="2.8" fill="#FFFFFF" />
        <circle cx="61" cy="50" r="2.8" fill="#FFFFFF" />
        <ellipse cx="50" cy="61" rx="4.5" ry="3" fill="#1E293B" />
        <path d="M45 67 Q50 71 55 67" stroke="#1E293B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (presetKey === 'penguin') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} className="w-full h-full">
        <rect width="100" height="100" rx="50" fill="#EFF6FF" />
        <circle cx="50" cy="55" r="29" fill="#1D4ED8" />
        <ellipse cx="50" cy="61" rx="20" ry="20" fill="#FFFFFF" />
        <circle cx="40" cy="49" r="3.8" fill="#0F2342" />
        <circle cx="60" cy="49" r="3.8" fill="#0F2342" />
        <circle cx="41" cy="47.8" r="1.3" fill="#FFFFFF" />
        <circle cx="61" cy="47.8" r="1.3" fill="#FFFFFF" />
        <polygon points="44,56 56,56 50,63" fill="#F59E0B" />
        <rect x="30" y="75" width="40" height="8" rx="4" fill="#FACC15" />
      </svg>
    );
  }

  if (presetKey === 'fox') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} className="w-full h-full">
        <rect width="100" height="100" rx="50" fill="#FEF2F2" />
        <polygon points="20,46 28,16 46,35" fill="#DC2626" />
        <polygon points="80,46 72,16 54,35" fill="#DC2626" />
        <polygon points="26,40 30,23 41,35" fill="#1E293B" />
        <polygon points="74,40 70,23 59,35" fill="#1E293B" />
        <circle cx="50" cy="56" r="27" fill="#EF4444" />
        <path d="M25 60 Q50 52 75 60 Q68 83 50 83 Q32 83 25 60 Z" fill="#FFF7ED" />
        <circle cx="39" cy="51" r="3.6" fill="#0F2342" />
        <circle cx="61" cy="51" r="3.6" fill="#0F2342" />
        <circle cx="50" cy="63" r="4" fill="#0F2342" />
        <path d="M44 70 Q50 74 56 70" stroke="#0F2342" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (presetKey === 'bear') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} className="w-full h-full">
        <rect width="100" height="100" rx="50" fill="#FEFCE8" />
        <circle cx="28" cy="31" r="10" fill="#92400E" />
        <circle cx="72" cy="31" r="10" fill="#92400E" />
        <circle cx="28" cy="31" r="5" fill="#FDE68A" />
        <circle cx="72" cy="31" r="5" fill="#FDE68A" />
        <circle cx="50" cy="56" r="28" fill="#B45309" />
        <ellipse cx="50" cy="63" rx="13" ry="10" fill="#FEF3C7" />
        <circle cx="39" cy="50" r="3.8" fill="#0F2342" />
        <circle cx="61" cy="50" r="3.8" fill="#0F2342" />
        <ellipse cx="50" cy="59" rx="4.5" ry="3.2" fill="#451A03" />
        <path d="M44 66 Q50 71 56 66" stroke="#451A03" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (presetKey === 'golden_otter') {
    return (
      <svg viewBox="0 0 100 100" width={size} height={size} className="w-full h-full">
        <rect width="100" height="100" rx="50" fill="#FEF9C3" />
        <polygon points="38,24 44,14 50,21 56,14 62,24" fill="#F59E0B" />
        <circle cx="29" cy="34" r="9" fill="#D97706" />
        <circle cx="71" cy="34" r="9" fill="#D97706" />
        <circle cx="50" cy="57" r="27" fill="#F59E0B" />
        <ellipse cx="50" cy="64" rx="17" ry="12" fill="#FEF3C7" />
        <circle cx="39" cy="50" r="3.8" fill="#0F2342" />
        <circle cx="61" cy="50" r="3.8" fill="#0F2342" />
        <circle cx="40.3" cy="48.8" r="1.4" fill="#FFFFFF" />
        <circle cx="62.3" cy="48.8" r="1.4" fill="#FFFFFF" />
        <ellipse cx="50" cy="59" rx="4.8" ry="3.4" fill="#78350F" />
        <path d="M43 66 Q50 72 57 66" stroke="#78350F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  // Default Otter
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="w-full h-full">
      <rect width="100" height="100" rx="50" fill="#EBF4FF" />
      <circle cx="29" cy="35" r="9" fill="#8B5A3C" />
      <circle cx="71" cy="35" r="9" fill="#8B5A3C" />
      <circle cx="50" cy="57" r="27" fill="#A46B48" />
      <ellipse cx="50" cy="64" rx="17" ry="12" fill="#F4DFCC" />
      <circle cx="39" cy="50" r="3.8" fill="#0F2342" />
      <circle cx="61" cy="50" r="3.8" fill="#0F2342" />
      <circle cx="40.2" cy="48.8" r="1.3" fill="#FFFFFF" />
      <circle cx="62.2" cy="48.8" r="1.3" fill="#FFFFFF" />
      <ellipse cx="50" cy="59" rx="4.6" ry="3.2" fill="#2A1C16" />
      <path d="M43 66 Q50 71 57 66" stroke="#2A1C16" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export function getBackgroundStyle(bgItem: ShopItem | null): React.CSSProperties {
  if (!bgItem) {
    return {
      background: 'linear-gradient(135deg, #1E88E5 0%, #2563EB 100%)',
    };
  }
  if (bgItem.previewUrl || bgItem.assetUrl) {
    const img = bgItem.assetUrl || bgItem.previewUrl;
    return {
      backgroundImage: `linear-gradient(rgba(15,35,66,0.35), rgba(15,35,66,0.55)), url(${img})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  switch (bgItem.presetKey) {
    case 'blue_sky':
      return { background: 'linear-gradient(135deg, #38BDF8 0%, #1E88E5 100%)' };
    case 'ocean':
      return { background: 'linear-gradient(135deg, #0284C7 0%, #0D9488 100%)' };
    case 'forest':
      return { background: 'linear-gradient(135deg, #16A34A 0%, #065F46 100%)' };
    case 'night_galaxy':
      return { background: 'linear-gradient(135deg, #0F172A 0%, #312E81 60%, #4C1D95 100%)' };
    case 'candy_world':
      return { background: 'linear-gradient(135deg, #EC4899 0%, #F97316 100%)' };
    case 'animated_space':
      return {
        background: 'linear-gradient(135deg, #090D16 0%, #1E3A8A 50%, #6D28D9 100%)',
      };
    default: {
      const meta = parseItemMetadata(bgItem.metadataJson);
      const from = typeof meta.from === 'string' ? meta.from : '#1E88E5';
      const to = typeof meta.to === 'string' ? meta.to : '#1565C0';
      return { background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)` };
    }
  }
}

export const ProfileAvatarView: React.FC<{
  avatarItem: ShopItem | null;
  frameItem: ShopItem | null;
  size?: 'sm' | 'md' | 'lg';
}> = ({ avatarItem, frameItem, size = 'lg' }) => {
  const dim = size === 'sm' ? 'w-14 h-14' : size === 'md' ? 'w-20 h-20' : 'w-24 h-24 sm:w-28 sm:h-28';
  const preset = avatarItem?.presetKey ?? 'otter_classic';
  const imgUrl = avatarItem?.assetUrl || avatarItem?.previewUrl || null;

  let ringClass = 'p-1 bg-white shadow-md';
  let ringStyle: React.CSSProperties = {};
  let spinOverlay = false;

  if (frameItem) {
    switch (frameItem.presetKey) {
      case 'blue_solid':
        ringClass = 'p-1.5 bg-[#1E88E5] shadow-md';
        break;
      case 'golden_ring':
        ringClass = 'p-1.5 bg-gradient-to-tr from-[#B45309] via-[#FACC15] to-[#FEF08A] shadow-lg';
        break;
      case 'rainbow_ring':
        ringClass =
          'p-1.5 bg-gradient-to-tr from-[#EF4444] via-[#FACC15] via-[#22C55E] to-[#3B82F6] shadow-lg';
        break;
      case 'neon_cyan':
        ringClass = 'p-1.5 bg-[#06B6D4] shadow-[0_0_20px_rgba(6,182,212,0.7)]';
        break;
      case 'animated_spin':
        ringClass = 'p-1.5 bg-gradient-to-tr from-[#1E88E5] via-[#22C55E] to-[#38BDF8] shadow-lg';
        spinOverlay = true;
        break;
      case 'mythic_aurora':
        ringClass = 'p-1.5 bg-gradient-to-tr from-[#EC4899] via-[#8B5CF6] to-[#06B6D4] shadow-xl';
        spinOverlay = true;
        break;
      default: {
        const meta = parseItemMetadata(frameItem.metadataJson);
        const col = typeof meta.borderColor === 'string' ? meta.borderColor : '#1E88E5';
        ringClass = 'p-1.5 shadow-md';
        ringStyle = { backgroundColor: col };
      }
    }
  }

  return (
    <div className={`relative rounded-full ${dim} shrink-0 flex items-center justify-center`}>
      <div
        className={`absolute inset-0 rounded-full ${ringClass} ${
          spinOverlay ? 'animate-isyara-spin' : ''
        }`}
        style={ringStyle}
      />
      <div className="relative z-10 w-full h-full rounded-full overflow-hidden bg-white border-2 border-white">
        <AvatarIllustration presetKey={preset} imageUrl={imgUrl} />
      </div>
      {frameItem?.presetKey === 'golden_ring' && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 bg-[#FEF08A] border border-[#EAB308] text-[#854D0E] rounded-full p-1">
          <Crown className="w-3.5 h-3.5" />
        </span>
      )}
    </div>
  );
};

export const CosmeticThumb: React.FC<{ item: ShopItem }> = ({ item }) => {
  if (item.previewUrl && item.category !== 'music') {
    return (
      <div className="w-full h-36 rounded-2xl overflow-hidden bg-[#F1F6FE] border border-[#E2ECF9]">
        <img src={item.previewUrl} alt={item.name} className="w-full h-full object-cover" />
      </div>
    );
  }

  if (item.category === 'avatar') {
    return (
      <div className="w-full h-36 rounded-2xl bg-[#F1F6FE] border border-[#E2ECF9] flex items-center justify-center p-3">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-white shadow-sm">
          <AvatarIllustration
            presetKey={item.presetKey}
            imageUrl={item.assetUrl || item.previewUrl}
          />
        </div>
      </div>
    );
  }

  if (item.category === 'frame') {
    return (
      <div className="w-full h-36 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] flex items-center justify-center">
        <ProfileAvatarView avatarItem={null} frameItem={item} size="md" />
      </div>
    );
  }

  if (item.category === 'background') {
    return (
      <div
        className={`w-full h-36 rounded-2xl border border-[#E2ECF9] relative overflow-hidden ${
          item.presetKey === 'animated_space' ? 'animate-isyara-aurora' : ''
        }`}
        style={getBackgroundStyle(item)}
      >
        <div className="absolute bottom-2.5 left-3 right-3 text-white text-xs font-bold drop-shadow">
          Pratinjau Latar Profil
        </div>
      </div>
    );
  }

  if (item.category === 'decoration') {
    return (
      <div className="w-full h-36 rounded-2xl bg-[#0F2342] text-white border border-[#1E3A5F] relative overflow-hidden flex items-center justify-center">
        <DecorationOverlay presetKey={item.presetKey} />
        <span className="relative z-10 text-xs font-bold text-white/90">Dekorasi Profil</span>
      </div>
    );
  }

  if (item.category === 'effect') {
    const glowStyle = getEffectCardClass(item);
    return (
      <div className="w-full h-36 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] flex items-center justify-center p-4">
        <div
          className={`w-full h-20 rounded-xl bg-white border flex items-center justify-center text-xs font-extrabold text-[#0F2342] ${glowStyle}`}
        >
          <Sparkles className="w-4 h-4 mr-1.5 text-[#1E88E5]" />
          Efek Kartu Profil
        </div>
      </div>
    );
  }

  if (item.category === 'music') {
    return (
      <div className="w-full h-36 rounded-2xl bg-[#EBF4FF] border border-[#BFDBFE] flex flex-col items-center justify-center gap-2 p-4">
        <div className="w-12 h-12 rounded-2xl bg-[#1E88E5] text-white flex items-center justify-center shadow-sm">
          <Music className="w-6 h-6" />
        </div>
        <span className="text-xs font-bold text-[#1E3A8A]">Audio Profil Interaktif</span>
      </div>
    );
  }

  if (item.category === 'nameplate') {
    const meta = parseItemMetadata(item.metadataJson);
    const bg =
      typeof meta.bg === 'string'
        ? meta.bg
        : 'linear-gradient(90deg, #1E88E5 0%, #6366F1 100%)';
    const textCol = typeof meta.text === 'string' ? meta.text : '#FFFFFF';
    return (
      <div className="w-full h-36 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] flex items-center justify-center px-4">
        <div
          className="px-4 py-2 rounded-xl font-display font-extrabold text-sm shadow-sm"
          style={{ background: bg, color: textCol }}
        >
          Pembelajar ISYARA
        </div>
      </div>
    );
  }

  // Badge
  const meta = parseItemMetadata(item.metadataJson);
  const badgeLabel = typeof meta.label === 'string' ? meta.label : item.name;
  const badgeCol = typeof meta.color === 'string' ? meta.color : '#1E88E5';
  return (
    <div className="w-full h-36 rounded-2xl bg-[#F8FBFF] border border-[#E2ECF9] flex items-center justify-center px-4">
      <div
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-display font-extrabold text-xs text-white shadow-sm"
        style={{ backgroundColor: badgeCol }}
      >
        <Award className="w-4 h-4" />
        <span>{badgeLabel}</span>
      </div>
    </div>
  );
};

const DecorationOverlay: React.FC<{ presetKey: string }> = ({ presetKey }) => {
  if (presetKey === 'floating_stars') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Star className="w-5 h-5 text-[#FACC15] fill-[#FACC15] absolute top-4 left-6 animate-isyara-float" />
        <Star className="w-4 h-4 text-[#FDE047] fill-[#FDE047] absolute top-6 right-8 animate-isyara-twinkle" />
        <Star className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15] absolute bottom-5 right-16 animate-isyara-float" />
      </div>
    );
  }
  if (presetKey === 'sparkles') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Sparkles className="w-5 h-5 text-[#FDE047] absolute top-4 left-5 animate-isyara-twinkle" />
        <Sparkles className="w-6 h-6 text-[#FEF08A] absolute top-5 right-6 animate-isyara-float" />
        <Sparkles className="w-4 h-4 text-white absolute bottom-4 right-14 animate-isyara-twinkle" />
      </div>
    );
  }
  if (presetKey === 'clouds') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Cloud className="w-8 h-8 text-white/75 fill-white/40 absolute top-3 left-5 animate-isyara-float" />
        <Cloud className="w-7 h-7 text-white/70 fill-white/35 absolute top-4 right-7 animate-isyara-float" />
      </div>
    );
  }
  if (presetKey === 'floating_hearts') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Heart className="w-5 h-5 text-[#FB7185] fill-[#FB7185] absolute top-4 left-6 animate-isyara-float" />
        <Heart className="w-4 h-4 text-[#FDA4AF] fill-[#FDA4AF] absolute top-6 right-8 animate-isyara-twinkle" />
      </div>
    );
  }
  if (presetKey === 'mini_mascot') {
    return (
      <div className="pointer-events-none absolute bottom-3 right-4 w-11 h-11 rounded-full border-2 border-white shadow-md overflow-hidden animate-isyara-float">
        <AvatarIllustration presetKey="otter_classic" size={44} />
      </div>
    );
  }
  return null;
};

function getEffectCardClass(effectItem: ShopItem | null): string {
  if (!effectItem) return 'border-[#DCE8F8]';
  switch (effectItem.presetKey) {
    case 'glow_blue':
      return 'border-[#60A5FA] shadow-[0_0_24px_rgba(30,136,229,0.35)]';
    case 'neon_aura':
      return 'border-[#06B6D4] shadow-[0_0_28px_rgba(6,182,212,0.5)]';
    case 'golden_aura':
      return 'border-[#FACC15] shadow-[0_0_28px_rgba(234,179,8,0.45)]';
    case 'rainbow_border':
      return 'border-[#EC4899] ring-2 ring-[#6366F1]/40 shadow-[0_0_30px_rgba(168,85,247,0.35)]';
    default:
      return 'border-[#60A5FA] shadow-[0_0_20px_rgba(30,136,229,0.28)]';
  }
}

export const ProfileBannerCard: React.FC<{
  username: string;
  level: number;
  totalXp: number;
  currentStreak: number;
  equipped: EquippedCosmetics;
  settings: ProfileSettingsData;
  onVolumeChange?: (nextVolume: number) => void;
  actionsSlot?: React.ReactNode;
}> = ({
  username,
  level,
  totalXp,
  currentStreak,
  equipped,
  settings,
  onVolumeChange,
  actionsSlot,
}) => {
  const effectClass = getEffectCardClass(equipped.effect);
  const nameplateMeta = parseItemMetadata(equipped.nameplate?.metadataJson);
  const badgeMeta = parseItemMetadata(equipped.badge?.metadataJson);

  return (
    <div
      className={`rounded-3xl bg-white border-2 overflow-hidden transition-shadow ${effectClass}`}
    >
      {/* Discord-inspired Banner Header */}
      <div
        className={`relative h-36 sm:h-44 p-4 flex items-start justify-between ${
          equipped.background?.presetKey === 'animated_space' ? 'animate-isyara-aurora' : ''
        }`}
        style={getBackgroundStyle(equipped.background)}
      >
        {equipped.decoration && (
          <DecorationOverlay presetKey={equipped.decoration.presetKey} />
        )}

        <div className="relative z-10 text-xs font-bold text-white/90 bg-black/25 px-3 py-1 rounded-xl">
          Kartu Profil ISYARA
        </div>
        {actionsSlot && <div className="relative z-10">{actionsSlot}</div>}
      </div>

      {/* Avatar + Nameplate + Bio Body */}
      <div className="px-5 sm:px-6 pb-6">
        <div className="-mt-12 sm:-mt-14 flex flex-wrap items-end justify-between gap-4">
          <ProfileAvatarView avatarItem={equipped.avatar} frameItem={equipped.frame} size="lg" />
          <div className="flex items-center gap-4 text-xs font-bold text-[#475569] tabular-nums pt-2">
            <span className="inline-flex items-center gap-1 text-[#1E88E5]">
              <Zap className="w-4 h-4 fill-[#38BDF8]" />
              Level {level}
            </span>
            <span aria-hidden="true">·</span>
            <span>{totalXp} XP</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#D97706]">
              <Flame className="w-4 h-4 fill-[#F59E0B]" />
              {currentStreak} hari
            </span>
          </div>
        </div>

        {/* Username / Nameplate + Badge */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {equipped.nameplate ? (
            <div
              className="px-3.5 py-1.5 rounded-xl font-display text-xl sm:text-2xl font-extrabold shadow-sm"
              style={{
                background:
                  typeof nameplateMeta.bg === 'string'
                    ? nameplateMeta.bg
                    : 'linear-gradient(90deg,#1E88E5,#6366F1)',
                color:
                  typeof nameplateMeta.text === 'string' ? nameplateMeta.text : '#FFFFFF',
              }}
            >
              {username}
            </div>
          ) : (
            <h2 className="font-display text-2xl font-extrabold text-[#0F2342]">
              {username}
            </h2>
          )}

          {equipped.badge && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold text-white shadow-sm"
              style={{
                backgroundColor:
                  typeof badgeMeta.color === 'string' ? badgeMeta.color : '#1E88E5',
              }}
            >
              <Award className="w-3.5 h-3.5" />
              <span>
                {typeof badgeMeta.label === 'string'
                  ? badgeMeta.label
                  : equipped.badge.name}
              </span>
            </span>
          )}
        </div>

        {/* Bio */}
        {settings.bio && (
          <p className="mt-3 text-sm text-[#334155] leading-relaxed bg-[#F8FBFF] border border-[#E2ECF9] rounded-2xl px-4 py-3">
            {settings.bio}
          </p>
        )}

        {/* Active Profile Music Player (No autoplay) */}
        {equipped.music && (
          <div className="mt-4">
            <ProfileMusicPlayer
              musicItem={equipped.music}
              volume={settings.musicVolume}
              onVolumeChange={onVolumeChange}
              compact
            />
          </div>
        )}
      </div>
    </div>
  );
};
