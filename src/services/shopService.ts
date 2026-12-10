import { and, asc, count, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  achievements,
  activityLogs,
  lessonProgress,
  profileSettings,
  shopItems,
  userAchievements,
  userEquippedItems,
  userInventory,
  users,
  userStats,
  xpTransactions,
} from '../db/schema.ts';
import { ensureStarterCosmetics } from '../db/seed.ts';

export const SHOP_CATEGORIES = [
  'avatar',
  'frame',
  'background',
  'decoration',
  'effect',
  'music',
  'nameplate',
  'badge',
] as const;

export type ShopCategory = (typeof SHOP_CATEGORIES)[number];

export const SHOP_RARITIES = ['common', 'rare', 'epic', 'legendary', 'mythic'] as const;
export type ShopRarity = (typeof SHOP_RARITIES)[number];

const RARITY_WEIGHT: Record<string, number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
};

export interface EquippedCosmeticsMap {
  avatar: typeof shopItems.$inferSelect | null;
  frame: typeof shopItems.$inferSelect | null;
  background: typeof shopItems.$inferSelect | null;
  decoration: typeof shopItems.$inferSelect | null;
  effect: typeof shopItems.$inferSelect | null;
  music: typeof shopItems.$inferSelect | null;
  nameplate: typeof shopItems.$inferSelect | null;
  badge: typeof shopItems.$inferSelect | null;
}

export async function getEquippedCosmeticsForUser(userId: number): Promise<EquippedCosmeticsMap> {
  await ensureStarterCosmetics(userId);
  const eqRows = await db
    .select()
    .from(userEquippedItems)
    .where(eq(userEquippedItems.userId, userId));
  const row = eqRows[0];
  if (!row) {
    return {
      avatar: null,
      frame: null,
      background: null,
      decoration: null,
      effect: null,
      music: null,
      nameplate: null,
      badge: null,
    };
  }

  const ids = [
    row.avatarItemId,
    row.frameItemId,
    row.backgroundItemId,
    row.decorationItemId,
    row.effectItemId,
    row.musicItemId,
    row.nameplateItemId,
    row.badgeItemId,
  ].filter((id): id is number => typeof id === 'number');

  const itemMap = new Map<number, typeof shopItems.$inferSelect>();
  if (ids.length > 0) {
    const items = await db.select().from(shopItems).where(inArray(shopItems.id, ids));
    for (const item of items) {
      itemMap.set(item.id, item);
    }
  }

  return {
    avatar: row.avatarItemId ? itemMap.get(row.avatarItemId) ?? null : null,
    frame: row.frameItemId ? itemMap.get(row.frameItemId) ?? null : null,
    background: row.backgroundItemId ? itemMap.get(row.backgroundItemId) ?? null : null,
    decoration: row.decorationItemId ? itemMap.get(row.decorationItemId) ?? null : null,
    effect: row.effectItemId ? itemMap.get(row.effectItemId) ?? null : null,
    music: row.musicItemId ? itemMap.get(row.musicItemId) ?? null : null,
    nameplate: row.nameplateItemId ? itemMap.get(row.nameplateItemId) ?? null : null,
    badge: row.badgeItemId ? itemMap.get(row.badgeItemId) ?? null : null,
  };
}

export async function getShopCatalogForUser(
  userId: number | null,
  filters: {
    search?: string;
    category?: string;
    rarity?: string;
    sort?: string;
    ownership?: string;
  },
) {
  const allItems = await db
    .select()
    .from(shopItems)
    .where(eq(shopItems.isActive, true))
    .orderBy(desc(shopItems.isFeatured), asc(shopItems.priceXp), asc(shopItems.id));

  let ownedIds = new Set<number>();
  let stats = null;

  if (userId) {
    await ensureStarterCosmetics(userId);
    const [invRows, statRows] = await Promise.all([
      db
        .select({ itemId: userInventory.itemId })
        .from(userInventory)
        .where(eq(userInventory.userId, userId)),
      db.select().from(userStats).where(eq(userStats.userId, userId)),
    ]);
    ownedIds = new Set(invRows.map((r) => r.itemId));
    stats = statRows[0] ?? null;
  }

  const searchLower = (filters.search ?? '').trim().toLowerCase();
  const category = (filters.category ?? 'all').trim().toLowerCase();
  const rarity = (filters.rarity ?? 'all').trim().toLowerCase();
  const ownership = (filters.ownership ?? 'all').trim().toLowerCase();
  const sort = (filters.sort ?? 'featured').trim().toLowerCase();

  let items = allItems.map((item) => ({
    ...item,
    owned: ownedIds.has(item.id),
  }));

  if (searchLower) {
    items = items.filter(
      (i) =>
        i.name.toLowerCase().includes(searchLower) ||
        i.description.toLowerCase().includes(searchLower),
    );
  }

  if (category && category !== 'all') {
    if (category === 'nameplates_badges') {
      items = items.filter((i) => i.category === 'nameplate' || i.category === 'badge');
    } else {
      items = items.filter((i) => i.category === category);
    }
  }

  if (rarity && rarity !== 'all') {
    items = items.filter((i) => i.rarity === rarity);
  }

  if (ownership === 'owned') {
    items = items.filter((i) => i.owned);
  } else if (ownership === 'unowned') {
    items = items.filter((i) => !i.owned);
  }

  if (sort === 'price_asc') {
    items.sort((a, b) => a.priceXp - b.priceXp);
  } else if (sort === 'price_desc') {
    items.sort((a, b) => b.priceXp - a.priceXp);
  } else if (sort === 'newest') {
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sort === 'rarity') {
    items.sort((a, b) => (RARITY_WEIGHT[b.rarity] ?? 0) - (RARITY_WEIGHT[a.rarity] ?? 0));
  }

  const featuredItems = allItems
    .filter((i) => i.isFeatured)
    .map((i) => ({ ...i, owned: ownedIds.has(i.id) }));

  return {
    items,
    featuredItems,
    stats,
  };
}

export async function purchaseShopItem(userId: number, itemId: number) {
  return await db.transaction(async (tx) => {
    const itemRows = await tx.select().from(shopItems).where(eq(shopItems.id, itemId));
    const item = itemRows[0];
    if (!item || !item.isActive) {
      throw new Error('Item toko tidak ditemukan atau sudah tidak tersedia.');
    }

    const existingInv = await tx
      .select()
      .from(userInventory)
      .where(and(eq(userInventory.userId, userId), eq(userInventory.itemId, itemId)));
    if (existingInv[0]) {
      throw new Error('Kamu sudah memiliki item kosmetik ini.');
    }

    const [statsBeforePurchase] = await tx
      .select()
      .from(userStats)
      .where(eq(userStats.userId, userId));
    if (!statsBeforePurchase || statsBeforePurchase.availableXp < item.priceXp) {
      throw new Error('Saldo XP kamu belum mencukupi untuk membeli item ini.');
    }

    const purchaseUpdate = await tx
      .update(userStats)
      .set({
        availableXp: sql`${userStats.availableXp} - ${item.priceXp}`,
        totalXpSpent: sql`${userStats.totalXpSpent} + ${item.priceXp}`,
      })
      .where(and(eq(userStats.userId, userId), sql`${userStats.availableXp} >= ${item.priceXp}`));

    if ((purchaseUpdate as any).affectedRows === 0) {
      throw new Error('Saldo XP kamu belum mencukupi untuk membeli item ini.');
    }

    const [updatedStats] = await tx
      .select()
      .from(userStats)
      .where(eq(userStats.userId, userId));

    await tx
      .insert(userInventory)
      .values({
        userId,
        itemId: item.id,
        purchasePriceXp: item.priceXp,
        source: 'purchase',
      });

    const [inventoryRow] = await tx
      .select()
      .from(userInventory)
      .where(and(eq(userInventory.userId, userId), eq(userInventory.itemId, item.id)));

    await tx.insert(xpTransactions).values({
      userId,
      amount: -item.priceXp,
      transactionType: 'spend',
      source: 'shop_purchase',
      description: `Membeli kosmetik "${item.name}"`,
      referenceId: String(item.id),
      referenceKey: `shop_buy:${userId}:${item.id}`,
    });

    await tx.insert(activityLogs).values({
      userId,
      action: 'shop_purchase',
      details: `Membeli item "${item.name}" (${item.category}) seharga ${item.priceXp} XP`,
    });

    return {
      item,
      inventoryRow,
      stats: updatedStats,
    };
  });
}

export async function getUserInventoryAndCustomization(userId: number) {
  await ensureStarterCosmetics(userId);

  const [invRows, equipped, settingsRows, statRows] = await Promise.all([
    db
      .select({
        inventoryId: userInventory.id,
        purchasedAt: userInventory.purchasedAt,
        purchasePriceXp: userInventory.purchasePriceXp,
        source: userInventory.source,
        item: shopItems,
      })
      .from(userInventory)
      .innerJoin(shopItems, eq(userInventory.itemId, shopItems.id))
      .where(eq(userInventory.userId, userId))
      .orderBy(desc(userInventory.purchasedAt)),
    getEquippedCosmeticsForUser(userId),
    db.select().from(profileSettings).where(eq(profileSettings.userId, userId)),
    db.select().from(userStats).where(eq(userStats.userId, userId)),
  ]);

  const settings = settingsRows[0] ?? {
    userId,
    bio: '',
    isPublic: true,
    musicVolume: 65,
  };

  return {
    inventory: invRows.map((r) => ({
      inventoryId: r.inventoryId,
      purchasedAt: r.purchasedAt,
      purchasePriceXp: r.purchasePriceXp,
      source: r.source,
      ...r.item,
    })),
    equipped,
    settings,
    stats: statRows[0] ?? null,
  };
}

export interface CustomizationInput {
  avatarItemId?: number | null;
  frameItemId?: number | null;
  backgroundItemId?: number | null;
  decorationItemId?: number | null;
  effectItemId?: number | null;
  musicItemId?: number | null;
  nameplateItemId?: number | null;
  badgeItemId?: number | null;
  bio?: string;
  isPublic?: boolean;
  musicVolume?: number;
}

const SLOT_CATEGORY_MAP: Array<[keyof CustomizationInput, ShopCategory]> = [
  ['avatarItemId', 'avatar'],
  ['frameItemId', 'frame'],
  ['backgroundItemId', 'background'],
  ['decorationItemId', 'decoration'],
  ['effectItemId', 'effect'],
  ['musicItemId', 'music'],
  ['nameplateItemId', 'nameplate'],
  ['badgeItemId', 'badge'],
];

export async function saveUserCustomization(userId: number, input: CustomizationInput) {
  await ensureStarterCosmetics(userId);

  const ownedRows = await db
    .select({
      itemId: shopItems.id,
      category: shopItems.category,
    })
    .from(userInventory)
    .innerJoin(shopItems, eq(userInventory.itemId, shopItems.id))
    .where(eq(userInventory.userId, userId));

  const ownedCategoryById = new Map<number, string>(ownedRows.map((r) => [r.itemId, r.category]));

  const currentEqRows = await db
    .select()
    .from(userEquippedItems)
    .where(eq(userEquippedItems.userId, userId));
  const currentEq = currentEqRows[0];

  const resolvedSlots: Record<string, number | null> = {
    avatarItemId: currentEq?.avatarItemId ?? null,
    frameItemId: currentEq?.frameItemId ?? null,
    backgroundItemId: currentEq?.backgroundItemId ?? null,
    decorationItemId: currentEq?.decorationItemId ?? null,
    effectItemId: currentEq?.effectItemId ?? null,
    musicItemId: currentEq?.musicItemId ?? null,
    nameplateItemId: currentEq?.nameplateItemId ?? null,
    badgeItemId: currentEq?.badgeItemId ?? null,
  };

  for (const [field, expectedCategory] of SLOT_CATEGORY_MAP) {
    if (field in input) {
      const val = input[field];
      if (val === null || val === undefined) {
        resolvedSlots[field] = null;
      } else {
        const numericId = Number(val);
        if (!Number.isFinite(numericId)) {
          throw new Error(`ID item tidak valid pada slot ${expectedCategory}.`);
        }
        const ownedCat = ownedCategoryById.get(numericId);
        if (!ownedCat) {
          throw new Error(`Item pada slot ${expectedCategory} belum dimiliki di inventori.`);
        }
        if (ownedCat !== expectedCategory) {
          throw new Error(`Kategori item tidak cocok dengan slot ${expectedCategory}.`);
        }
        resolvedSlots[field] = numericId;
      }
    }
  }

  await db
    .insert(userEquippedItems)
    .values({
      userId,
      avatarItemId: resolvedSlots.avatarItemId,
      frameItemId: resolvedSlots.frameItemId,
      backgroundItemId: resolvedSlots.backgroundItemId,
      decorationItemId: resolvedSlots.decorationItemId,
      effectItemId: resolvedSlots.effectItemId,
      musicItemId: resolvedSlots.musicItemId,
      nameplateItemId: resolvedSlots.nameplateItemId,
      badgeItemId: resolvedSlots.badgeItemId,
      updatedAt: new Date(),
    })
    .onDuplicateKeyUpdate({
      set: {
        avatarItemId: resolvedSlots.avatarItemId,
        frameItemId: resolvedSlots.frameItemId,
        backgroundItemId: resolvedSlots.backgroundItemId,
        decorationItemId: resolvedSlots.decorationItemId,
        effectItemId: resolvedSlots.effectItemId,
        musicItemId: resolvedSlots.musicItemId,
        nameplateItemId: resolvedSlots.nameplateItemId,
        badgeItemId: resolvedSlots.badgeItemId,
        updatedAt: new Date(),
      },
    });

  const hasSettingsUpdate =
    typeof input.bio === 'string' ||
    typeof input.isPublic === 'boolean' ||
    typeof input.musicVolume === 'number';

  if (hasSettingsUpdate) {
    const existingSettingsRows = await db
      .select()
      .from(profileSettings)
      .where(eq(profileSettings.userId, userId));
    const curSettings = existingSettingsRows[0];

    const bio =
      typeof input.bio === 'string'
        ? input.bio.trim().slice(0, 220)
        : curSettings?.bio ?? '';
    const isPublic =
      typeof input.isPublic === 'boolean' ? input.isPublic : curSettings?.isPublic ?? true;
    const musicVolume =
      typeof input.musicVolume === 'number'
        ? Math.min(100, Math.max(0, Math.round(input.musicVolume)))
        : curSettings?.musicVolume ?? 65;

    await db
      .insert(profileSettings)
      .values({
        userId,
        bio,
        isPublic,
        musicVolume,
        updatedAt: new Date(),
      })
      .onDuplicateKeyUpdate({
        set: {
          bio,
          isPublic,
          musicVolume,
          updatedAt: new Date(),
        },
      });
  }

  return await getUserInventoryAndCustomization(userId);
}

export async function getPublicProfileData(
  targetUserId: number,
  viewerUserId: number | null,
  viewerRole: string | null,
) {
  const userRows = await db
    .select({
      id: users.id,
      username: users.username,
      avatarUrl: users.avatarUrl,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, targetUserId));

  const targetUser = userRows[0];
  if (!targetUser) return null;

  await ensureStarterCosmetics(targetUserId);

  const [statRows, settingsRows, equipped, completedLessonsRows, unlockedAchRows, ownedCountRows] =
    await Promise.all([
      db.select().from(userStats).where(eq(userStats.userId, targetUserId)),
      db.select().from(profileSettings).where(eq(profileSettings.userId, targetUserId)),
      getEquippedCosmeticsForUser(targetUserId),
      db
        .select({ total: count() })
        .from(lessonProgress)
        .where(
          and(eq(lessonProgress.userId, targetUserId), eq(lessonProgress.status, 'completed')),
        ),
      db
        .select({
          id: achievements.id,
          title: achievements.title,
          description: achievements.description,
          iconKey: achievements.iconKey,
          unlockedAt: userAchievements.unlockedAt,
        })
        .from(userAchievements)
        .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
        .where(eq(userAchievements.userId, targetUserId)),
      db
        .select({ total: count() })
        .from(userInventory)
        .where(eq(userInventory.userId, targetUserId)),
    ]);

  const settings = settingsRows[0] ?? {
    bio: '',
    isPublic: true,
    musicVolume: 65,
  };

  const isOwnerOrAdmin = viewerUserId === targetUserId || viewerRole === 'admin';
  if (!settings.isPublic && !isOwnerOrAdmin) {
    return {
      isPrivate: true,
      user: {
        id: targetUser.id,
        username: targetUser.username,
      },
    };
  }

  const stat = statRows[0];
  return {
    isPrivate: false,
    user: targetUser,
    stats: stat
      ? {
          totalXp: stat.totalXp,
          level: stat.level,
          currentStreak: stat.currentStreak,
          longestStreak: stat.longestStreak,
        }
      : {
          totalXp: 0,
          level: 1,
          currentStreak: 0,
          longestStreak: 0,
        },
    settings: {
      bio: settings.bio,
      isPublic: settings.isPublic,
      musicVolume: settings.musicVolume,
    },
    equipped,
    completedLessonsCount: completedLessonsRows[0]?.total ?? 0,
    ownedItemsCount: ownedCountRows[0]?.total ?? 0,
    achievements: unlockedAchRows,
  };
}

export async function getAdminShopOverview() {
  const [items, purchaseStats, topSelling, usersList] = await Promise.all([
    db.select().from(shopItems).orderBy(desc(shopItems.isFeatured), asc(shopItems.id)),
    db
      .select({
        totalPurchases: count(),
        totalXpSpent: sql<number>`COALESCE(SUM(${userInventory.purchasePriceXp}), 0)`,
      })
      .from(userInventory)
      .where(eq(userInventory.source, 'purchase')),
    db
      .select({
        itemId: shopItems.id,
        name: shopItems.name,
        category: shopItems.category,
        soldCount: count(),
      })
      .from(userInventory)
      .innerJoin(shopItems, eq(userInventory.itemId, shopItems.id))
      .where(eq(userInventory.source, 'purchase'))
      .groupBy(shopItems.id, shopItems.name, shopItems.category)
      .orderBy(desc(count()))
      .limit(1),
    db
      .select({
        id: users.id,
        username: users.username,
        email: users.email,
      })
      .from(users)
      .orderBy(asc(users.username)),
  ]);

  return {
    items,
    users: usersList,
    analytics: {
      totalItems: items.length,
      activeItems: items.filter((i) => i.isActive).length,
      totalPurchases: Number(purchaseStats[0]?.totalPurchases ?? 0),
      totalXpSpent: Number(purchaseStats[0]?.totalXpSpent ?? 0),
      bestSeller: topSelling[0] ?? null,
    },
  };
}

export async function grantShopItemAdmin(
  adminUserId: number,
  targetUserId: number,
  itemId: number,
) {
  const [targetUserRows, itemRows] = await Promise.all([
    db.select().from(users).where(eq(users.id, targetUserId)),
    db.select().from(shopItems).where(eq(shopItems.id, itemId)),
  ]);

  const targetUser = targetUserRows[0];
  const item = itemRows[0];
  if (!targetUser) throw new Error('Pengguna tujuan tidak ditemukan.');
  if (!item) throw new Error('Item toko tidak ditemukan.');

  const existing = await db
    .select()
    .from(userInventory)
    .where(and(eq(userInventory.userId, targetUserId), eq(userInventory.itemId, itemId)));
  if (existing[0]) {
    throw new Error(`${targetUser.username} sudah memiliki item "${item.name}".`);
  }

  await db.insert(userInventory).values({
    userId: targetUserId,
    itemId,
    purchasePriceXp: 0,
    source: 'admin_grant',
  });

  await db.insert(activityLogs).values({
    userId: targetUserId,
    action: 'admin_item_grant',
    details: `Admin #${adminUserId} menghadiahkan kosmetik "${item.name}" ke ${targetUser.username}`,
  });

  return { targetUser: targetUser.username, itemName: item.name };
}
