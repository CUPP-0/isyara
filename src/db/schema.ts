import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull().unique(),
    username: text('username').notNull(),
    passwordHash: text('password_hash'),
    role: text('role').notNull().default('user'),
    avatarUrl: text('avatar_url'),
    dailyGoalXp: integer('daily_goal_xp').notNull().default(50),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('users_email_idx').on(table.email)],
);

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const units = pgTable(
  'units',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id').references(() => categories.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull().default(''),
    description: text('description').notNull().default(''),
    coverImage: text('cover_image'),
    accentColor: text('accent_color').notNull().default('blue'),
    sortOrder: integer('sort_order').notNull().default(1),
    isPublished: boolean('is_published').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('units_sort_idx').on(table.sortOrder)],
);

export const lessons = pgTable(
  'lessons',
  {
    id: serial('id').primaryKey(),
    unitId: integer('unit_id')
      .references(() => units.id, { onDelete: 'cascade' })
      .notNull(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    xpReward: integer('xp_reward').notNull().default(20),
    sortOrder: integer('sort_order').notNull().default(1),
    estimatedMinutes: integer('estimated_minutes').notNull().default(4),
    isPublished: boolean('is_published').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('lessons_unit_sort_idx').on(table.unitId, table.sortOrder)],
);

export const animations = pgTable(
  'animations',
  {
    id: serial('id').primaryKey(),
    code: text('code').notNull().unique(),
    title: text('title').notNull(),
    assetUrl: text('asset_url'),
    videoUrl: text('video_url'),
    gesturePreset: text('gesture_preset').notNull(),
    durationSec: integer('duration_sec').notNull().default(3),
    isValidated: boolean('is_validated').notNull().default(false),
    validatorName: text('validator_name'),
    validationNotes: text('validation_notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('animations_code_idx').on(table.code)],
);

export const vocabularies = pgTable(
  'vocabularies',
  {
    id: serial('id').primaryKey(),
    categoryId: integer('category_id').references(() => categories.id, { onDelete: 'set null' }),
    animationId: integer('animation_id').references(() => animations.id, { onDelete: 'set null' }),
    word: text('word').notNull(),
    meaning: text('meaning').notNull(),
    pronunciationHint: text('pronunciation_hint').notNull().default(''),
    gestureGuide: text('gesture_guide').notNull(),
    handshapeNotes: text('handshape_notes').notNull().default(''),
    exampleSentence: text('example_sentence').notNull().default(''),
    difficulty: text('difficulty').notNull().default('beginner'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('vocabularies_word_idx').on(table.word),
    index('vocabularies_category_idx').on(table.categoryId),
  ],
);

export const questions = pgTable(
  'questions',
  {
    id: serial('id').primaryKey(),
    lessonId: integer('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    vocabularyId: integer('vocabulary_id').references(() => vocabularies.id, { onDelete: 'set null' }),
    questionType: text('question_type').notNull(),
    promptText: text('prompt_text').notNull(),
    hintText: text('hint_text').notNull().default(''),
    correctAnswer: text('correct_answer').notNull(),
    sortOrder: integer('sort_order').notNull().default(1),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('questions_lesson_idx').on(table.lessonId, table.sortOrder)],
);

export const questionOptions = pgTable(
  'question_options',
  {
    id: serial('id').primaryKey(),
    questionId: integer('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    label: text('label').notNull(),
    value: text('value').notNull(),
    mediaUrl: text('media_url'),
    isCorrect: boolean('is_correct').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(1),
  },
  (table) => [index('question_options_question_idx').on(table.questionId)],
);

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    lessonId: integer('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status').notNull().default('completed'),
    bestScore: integer('best_score').notNull().default(0),
    correctCount: integer('correct_count').notNull().default(0),
    wrongCount: integer('wrong_count').notNull().default(0),
    xpAwarded: boolean('xp_awarded').notNull().default(false),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('lesson_progress_user_lesson_uidx').on(table.userId, table.lessonId)],
);

export const userAnswers = pgTable(
  'user_answers',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    lessonId: integer('lesson_id')
      .references(() => lessons.id, { onDelete: 'cascade' })
      .notNull(),
    questionId: integer('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    submittedAnswer: text('submitted_answer').notNull(),
    isCorrect: boolean('is_correct').notNull(),
    answeredAt: timestamp('answered_at').defaultNow().notNull(),
  },
  (table) => [index('user_answers_user_lesson_idx').on(table.userId, table.lessonId)],
);

export const userStats = pgTable(
  'user_stats',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    totalXp: integer('total_xp').notNull().default(0),
    availableXp: integer('available_xp').notNull().default(0),
    totalXpSpent: integer('total_xp_spent').notNull().default(0),
    weeklyXp: integer('weekly_xp').notNull().default(0),
    level: integer('level').notNull().default(1),
    currentStreak: integer('current_streak').notNull().default(0),
    longestStreak: integer('longest_streak').notNull().default(0),
    hearts: integer('hearts').notNull().default(5),
    maxHearts: integer('max_hearts').notNull().default(5),
    heartsUpdatedAt: timestamp('hearts_updated_at').defaultNow().notNull(),
    lastActiveDate: text('last_active_date'),
    todayXp: integer('today_xp').notNull().default(0),
    todayLessons: integer('today_lessons').notNull().default(0),
    todayQuestions: integer('today_questions').notNull().default(0),
    todayDate: text('today_date'),
  },
  (table) => [
    index('user_stats_total_xp_idx').on(table.totalXp),
    index('user_stats_weekly_xp_idx').on(table.weeklyXp),
  ],
);

export const dailyMissions = pgTable('daily_missions', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  missionType: text('mission_type').notNull(),
  targetCount: integer('target_count').notNull(),
  xpBonus: integer('xp_bonus').notNull().default(15),
  isActive: boolean('is_active').notNull().default(true),
});

export const userMissions = pgTable(
  'user_missions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    missionId: integer('mission_id')
      .references(() => dailyMissions.id, { onDelete: 'cascade' })
      .notNull(),
    missionDate: text('mission_date').notNull(),
    progress: integer('progress').notNull().default(0),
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

export const achievements = pgTable('achievements', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  iconKey: text('icon_key').notNull(),
  ruleType: text('rule_type').notNull(),
  ruleTarget: integer('rule_target').notNull().default(1),
  xpBonus: integer('xp_bonus').notNull().default(25),
});

export const userAchievements = pgTable(
  'user_achievements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    achievementId: integer('achievement_id')
      .references(() => achievements.id, { onDelete: 'cascade' })
      .notNull(),
    unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_achievements_user_ach_uidx').on(table.userId, table.achievementId),
  ],
);

export const xpTransactions = pgTable(
  'xp_transactions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    amount: integer('amount').notNull(),
    transactionType: text('transaction_type').notNull().default('earn'),
    source: text('source').notNull(),
    description: text('description').notNull().default(''),
    referenceId: text('reference_id'),
    referenceKey: text('reference_key').unique(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('xp_transactions_user_idx').on(table.userId)],
);

export const userFavorites = pgTable(
  'user_favorites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    vocabularyId: integer('vocabulary_id')
      .references(() => vocabularies.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_favorites_user_vocab_uidx').on(table.userId, table.vocabularyId),
  ],
);

export const activityLogs = pgTable(
  'activity_logs',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    action: text('action').notNull(),
    details: text('details').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('activity_logs_user_idx').on(table.userId)],
);

export const shopItems = pgTable(
  'shop_items',
  {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description').notNull().default(''),
    category: text('category').notNull(),
    rarity: text('rarity').notNull().default('common'),
    priceXp: integer('price_xp').notNull().default(0),
    previewUrl: text('preview_url'),
    assetUrl: text('asset_url'),
    audioUrl: text('audio_url'),
    presetKey: text('preset_key').notNull().default('default'),
    metadataJson: text('metadata_json').notNull().default('{}'),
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

export const userInventory = pgTable(
  'user_inventory',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    itemId: integer('item_id')
      .references(() => shopItems.id, { onDelete: 'cascade' })
      .notNull(),
    purchasedAt: timestamp('purchased_at').defaultNow().notNull(),
    purchasePriceXp: integer('purchase_price_xp').notNull().default(0),
    source: text('source').notNull().default('purchase'),
  },
  (table) => [
    uniqueIndex('user_inventory_user_item_uidx').on(table.userId, table.itemId),
    index('user_inventory_user_idx').on(table.userId),
  ],
);

export const userEquippedItems = pgTable('user_equipped_items', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  avatarItemId: integer('avatar_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  frameItemId: integer('frame_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  backgroundItemId: integer('background_item_id').references(() => shopItems.id, {
    onDelete: 'set null',
  }),
  decorationItemId: integer('decoration_item_id').references(() => shopItems.id, {
    onDelete: 'set null',
  }),
  effectItemId: integer('effect_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  musicItemId: integer('music_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  nameplateItemId: integer('nameplate_item_id').references(() => shopItems.id, {
    onDelete: 'set null',
  }),
  badgeItemId: integer('badge_item_id').references(() => shopItems.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const profileSettings = pgTable('profile_settings', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  bio: text('bio').notNull().default(''),
  isPublic: boolean('is_public').notNull().default(true),
  musicVolume: integer('music_volume').notNull().default(65),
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
