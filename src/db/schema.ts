import {
  boolean,
  index,
  integer,
  mysqlTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

export const users = mysqlTable(
  'users',
  {
    id: int('id').autoincrement().primaryKey(),
    uid: varchar('uid', { length: 191 }).notNull().unique(),
    email: varchar('email', { length: 191 }).notNull().unique(),
    username: varchar('username', { length: 1000 }).notNull(),
    passwordHash: varchar('password_hash', { length: 1000 }),
    role: varchar('role', { length: 1000 }).notNull().default('user'),
    avatarUrl: varchar('avatar_url', { length: 1000 }),
    dailyGoalXp: int('daily_goal_xp').notNull().default(50),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('users_email_idx').on(table.email)],
);

export const categories = mysqlTable('categories', {
  id: int('id').autoincrement().primaryKey(),
  slug: varchar('slug', { length: 191 }).notNull().unique(),
  name: varchar('name', { length: 1000 }).notNull(),
  description: varchar('description', { length: 1000 }).notNull().default(''),
  sortOrder: int('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const units = mysqlTable(
  'units',
  {
    id: int('id').autoincrement().primaryKey(),
    categoryId: int('category_id').references(() => categories.id, { onDelete: 'set null' }),
    title: varchar('title', { length: 1000 }).notNull(),
    subtitle: varchar('subtitle', { length: 1000 }).notNull().default(''),
    description: varchar('description', { length: 1000 }).notNull().default(''),
    coverImage: varchar('cover_image', { length: 1000 }),
    accentColor: varchar('accent_color', { length: 1000 }).notNull().default('blue'),
    sortOrder: int('sort_order').notNull().default(1),
    isPublished: boolean('is_published').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('units_sort_idx').on(table.sortOrder)],
);

export const lessons = mysqlTable(
  'lessons',
  {
    id: int('id').autoincrement().primaryKey(),
    unitId: int('unit_id')
      .references(() => units.id, { onDelete: 'cascade' })
      .notNull(),
    title: varchar('title', { length: 1000 }).notNull(),
    description: varchar('description', { length: 1000 }).notNull().default(''),
    xpReward: int('xp_reward').notNull().default(20),
    sortOrder: int('sort_order').notNull().default(1),
    estimatedMinutes: int('estimated_minutes').notNull().default(4),
    isPublished: boolean('is_published').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('lessons_unit_sort_idx').on(table.unitId, table.sortOrder)],
);

export const animations = mysqlTable(
  'animations',
  {
    id: int('id').autoincrement().primaryKey(),
    code: varchar('code', { length: 191 }).notNull().unique(),
    title: varchar('title', { length: 1000 }).notNull(),
    assetUrl: varchar('asset_url', { length: 1000 }),
    videoUrl: varchar('video_url', { length: 1000 }),
    gesturePreset: varchar('gesture_preset', { length: 1000 }).notNull(),
    durationSec: int('duration_sec').notNull().default(3),
    isValidated: boolean('is_validated').notNull().default(false),
    validatorName: varchar('validator_name', { length: 1000 }),
    validationNotes: varchar('validation_notes', { length: 1000 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('animations_code_idx').on(table.code)],
);

export const vocabularies = mysqlTable(
  'vocabularies',
  {
    id: int('id').autoincrement().primaryKey(),
    categoryId: int('category_id').references(() => categories.id, { onDelete: 'set null' }),
    animationId: int('animation_id').references(() => animations.id, { onDelete: 'set null' }),
    word: varchar('word', { length: 191 }).notNull(),
    meaning: varchar('meaning', { length: 1000 }).notNull(),
    pronunciationHint: varchar('pronunciation_hint', { length: 1000 }).notNull().default(''),
    gestureGuide: varchar('gesture_guide', { length: 1000 }).notNull(),
    handshapeNotes: varchar('handshape_notes', { length: 1000 }).notNull().default(''),
    exampleSentence: varchar('example_sentence', { length: 1000 }).notNull().default(''),
    difficulty: varchar('difficulty', { length: 1000 }).notNull().default('beginner'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('vocabularies_word_idx').on(table.word),
    index('vocabularies_category_idx').on(table.categoryId),
  ],
);

export const questions = mysqlTable(
  'questions',
  {
    id: int('id').autoincrement().primaryKey(),
    lessonId: int('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    vocabularyId: int('vocabulary_id').references(() => vocabularies.id, { onDelete: 'set null' }),
    questionType: varchar('question_type', { length: 1000 }).notNull(),
    promptText: varchar('prompt_text', { length: 1000 }).notNull(),
    hintText: varchar('hint_text', { length: 1000 }).notNull().default(''),
    correctAnswer: varchar('correct_answer', { length: 1000 }).notNull(),
    sortOrder: int('sort_order').notNull().default(1),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('questions_lesson_idx').on(table.lessonId, table.sortOrder)],
);

export const questionOptions = mysqlTable(
  'question_options',
  {
    id: int('id').autoincrement().primaryKey(),
    questionId: int('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    label: varchar('label', { length: 1000 }).notNull(),
    value: varchar('value', { length: 1000 }).notNull(),
    mediaUrl: varchar('media_url', { length: 1000 }),
    isCorrect: boolean('is_correct').notNull().default(false),
    sortOrder: int('sort_order').notNull().default(1),
  },
  (table) => [index('question_options_question_idx').on(table.questionId)],
);

export const lessonProgress = mysqlTable(
  'lesson_progress',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    lessonId: int('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    status: varchar('status', { length: 1000 }).notNull().default('completed'),
    bestScore: int('best_score').notNull().default(0),
    correctCount: int('correct_count').notNull().default(0),
    wrongCount: int('wrong_count').notNull().default(0),
    xpAwarded: boolean('xp_awarded').notNull().default(false),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('lesson_progress_user_lesson_uidx').on(table.userId, table.lessonId)],
);

export const userAnswers = mysqlTable(
  'user_answers',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    lessonId: int('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    questionId: int('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    submittedAnswer: varchar('submitted_answer', { length: 1000 }).notNull(),
    isCorrect: boolean('is_correct').notNull(),
    answeredAt: timestamp('answered_at').defaultNow().notNull(),
  },
  (table) => [index('user_answers_user_lesson_idx').on(table.userId, table.lessonId)],
);

export const userStats = mysqlTable(
  'user_stats',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    totalXp: int('total_xp').notNull().default(0),
    availableXp: int('available_xp').notNull().default(0),
    totalXpSpent: int('total_xp_spent').notNull().default(0),
    weeklyXp: int('weekly_xp').notNull().default(0),
    level: int('level').notNull().default(1),
    currentStreak: int('current_streak').notNull().default(0),
    longestStreak: int('longest_streak').notNull().default(0),
    hearts: int('hearts').notNull().default(5),
    maxHearts: int('max_hearts').notNull().default(5),
    heartsUpdatedAt: timestamp('hearts_updated_at').defaultNow().notNull(),
    lastActiveDate: varchar('last_active_date', { length: 1000 }),
    todayXp: int('today_xp').notNull().default(0),
    todayLessons: int('today_lessons').notNull().default(0),
    todayQuestions: int('today_questions').notNull().default(0),
    todayDate: varchar('today_date', { length: 1000 }),
  },
  (table) => [
    index('user_stats_total_xp_idx').on(table.totalXp),
    index('user_stats_weekly_xp_idx').on(table.weeklyXp),
  ],
);

export const dailyMissions = mysqlTable('daily_missions', {
  id: int('id').autoincrement().primaryKey(),
  code: varchar('code', { length: 191 }).notNull().unique(),
  title: varchar('title', { length: 1000 }).notNull(),
  description: varchar('description', { length: 1000 }).notNull(),
  missionType: varchar('mission_type', { length: 1000 }).notNull(),
  targetCount: int('target_count').notNull(),
  xpBonus: int('xp_bonus').notNull().default(15),
  isActive: boolean('is_active').notNull().default(true),
});

export const userMissions = mysqlTable(
  'user_missions',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    missionId: int('mission_id')
      .references(() => dailyMissions.id, { onDelete: 'cascade' })
      .notNull(),
    missionDate: varchar('mission_date', { length: 1000 }).notNull(),
    progress: int('progress').notNull().default(0),
    isCompleted: boolean('is_completed').notNull().default(false),
    xpClaimed: boolean('xp_claimed').notNull().default(false),
  },
  (table) => [
    uniqueIndex('user_missions_user_mission_date_uidx').on(
      table.userId,
      table.missionId,
      table.missionDate,
    ),
  ],
);

export const achievements = mysqlTable('achievements', {
  id: int('id').autoincrement().primaryKey(),
  code: varchar('code', { length: 191 }).notNull().unique(),
  title: varchar('title', { length: 1000 }).notNull(),
  description: varchar('description', { length: 1000 }).notNull(),
  iconKey: varchar('icon_key', { length: 1000 }).notNull(),
  ruleType: varchar('rule_type', { length: 1000 }).notNull(),
  ruleTarget: int('rule_target').notNull().default(1),
  xpBonus: int('xp_bonus').notNull().default(25),
});

export const userAchievements = mysqlTable(
  'user_achievements',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    achievementId: int('achievement_id')
      .references(() => achievements.id, { onDelete: 'cascade' })
      .notNull(),
    unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_achievements_user_ach_uidx').on(table.userId, table.achievementId),
  ],
);

export const xpTransactions = mysqlTable(
  'xp_transactions',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    amount: int('amount').notNull(),
    transactionType: varchar('transaction_type', { length: 1000 }).notNull().default('earn'),
    source: varchar('source', { length: 1000 }).notNull(),
    description: varchar('description', { length: 1000 }).notNull().default(''),
    referenceId: varchar('reference_id', { length: 1000 }),
    referenceKey: varchar('reference_key', { length: 191 }).unique(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('xp_transactions_user_idx').on(table.userId)],
);

export const userFavorites = mysqlTable(
  'user_favorites',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    vocabularyId: int('vocabulary_id')
      .references(() => vocabularies.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_favorites_user_vocab_uidx').on(table.userId, table.vocabularyId),
  ],
);

export const activityLogs = mysqlTable(
  'activity_logs',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id').references(() => users.id, { onDelete: 'cascade' }),
    action: varchar('action', { length: 1000 }).notNull(),
    details: varchar('details', { length: 1000 }).notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('activity_logs_user_idx').on(table.userId)],
);

export const shopItems = mysqlTable(
  'shop_items',
  {
    id: int('id').autoincrement().primaryKey(),
    name: varchar('name', { length: 1000 }).notNull(),
    slug: varchar('slug', { length: 191 }).notNull().unique(),
    description: varchar('description', { length: 1000 }).notNull().default(''),
    category: varchar('category', { length: 191 }).notNull(),
    rarity: varchar('rarity', { length: 191 }).notNull().default('common'),
    priceXp: int('price_xp').notNull().default(0),
    previewUrl: varchar('preview_url', { length: 1000 }),
    assetUrl: varchar('asset_url', { length: 1000 }),
    audioUrl: varchar('audio_url', { length: 1000 }),
    presetKey: varchar('preset_key', { length: 1000 }).notNull().default('default'),
    metadataJson: varchar('metadata_json', { length: 1000 }).notNull().default('{}'),
    isActive: boolean('is_active').notNull().default(true),
    isLimited: boolean('is_limited').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('shop_items_category_idx').on(table.category),
    index('shop_items_rarity_idx').on(table.rarity),
  ],
);

export const userInventory = mysqlTable(
  'user_inventory',
  {
    id: int('id').autoincrement().primaryKey(),
    userId: int('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    itemId: int('item_id')
      .references(() => shopItems.id, { onDelete: 'cascade' })
      .notNull(),
    purchasedAt: timestamp('purchased_at').defaultNow().notNull(),
    purchasePriceXp: int('purchase_price_xp').notNull().default(0),
    source: varchar('source', { length: 1000 }).notNull().default('purchase'),
  },
  (table) => [
    uniqueIndex('user_inventory_user_item_uidx').on(table.userId, table.itemId),
    index('user_inventory_user_idx').on(table.userId),
  ],
);

export const userEquippedItems = mysqlTable('user_equipped_items', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  avatarItemId: int('avatar_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  frameItemId: int('frame_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  backgroundItemId: int('background_item_id').references(() => shopItems.id, {
    onDelete: 'set null',
  }),
  decorationItemId: int('decoration_item_id').references(() => shopItems.id, {
    onDelete: 'set null',
  }),
  effectItemId: int('effect_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  musicItemId: int('music_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  nameplateItemId: int('nameplate_item_id').references(() => shopItems.id, {
    onDelete: 'set null',
  }),
  badgeItemId: int('badge_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const profileSettings = mysqlTable('profile_settings', {
  id: int('id').autoincrement().primaryKey(),
  userId: int('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  bio: varchar('bio', { length: 1000 }).notNull().default(''),
  isPublic: boolean('is_public').notNull().default(true),
  musicVolume: int('music_volume').notNull().default(65),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const unitsRelations = relations(units, ({ one, many }) => ({
  category: one(categories, { fields: [units.categoryId], references: [categories.id] }),
  lessons: many(lessons),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  unit: one(units, { fields: [lessons.unitId], references: [units.id] }),
  questions: many(questions),
}));

export const vocabulariesRelations = relations(vocabularies, ({ one }) => ({
  category: one(categories, { fields: [vocabularies.categoryId], references: [categories.id] }),
  animation: one(animations, { fields: [vocabularies.animationId], references: [animations.id] }),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  lesson: one(lessons, { fields: [questions.lessonId], references: [lessons.id] }),
  vocabulary: one(vocabularies, {
    fields: [questions.vocabularyId],
    references: [vocabularies.id],
  }),
  options: many(questionOptions),
}));

export const questionOptionsRelations = relations(questionOptions, ({ one }) => ({
  question: one(questions, { fields: [questionOptions.questionId], references: [questions.id] }),
}));
