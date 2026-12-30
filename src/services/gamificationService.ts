import { and, count, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { ensureStarterCosmetics } from '../db/seed.ts';
import {
  achievements,
  activityLogs,
  dailyMissions,
  lessonProgress,
  lessons,
  userAchievements,
  userMissions,
  userStats,
  xpTransactions,
} from '../db/schema.ts';

export function getLocalDateString(date = new Date()): string {
  // Use Asia/Jakarta (UTC+7) as default Indonesian learner timezone
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

export function getYesterdayDateString(todayStr: string): string {
  const [y, m, d] = todayStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

export function computeLevel(totalXp: number): number {
  return Math.max(1, Math.floor(totalXp / 100) + 1);
}

export async function refreshDailyAndHearts(userId: number) {
  const today = getLocalDateString();
  const rows = await db.select().from(userStats).where(eq(userStats.userId, userId));
  let stats = rows[0];
  if (!stats) {
    await db
      .insert(userStats)
      .values({
        userId,
        todayDate: today,
      })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
    stats = (await db.select().from(userStats).where(eq(userStats.userId, userId)))[0];
  }

  let updatedHearts = stats.hearts;
  let updatedHeartsAt = stats.heartsUpdatedAt;
  if (stats.hearts < stats.maxHearts) {
    const elapsedMs = Date.now() - new Date(stats.heartsUpdatedAt).getTime();
    const regenCount = Math.floor(elapsedMs / (1000 * 60 * 20));
    if (regenCount > 0) {
      updatedHearts = Math.min(stats.maxHearts, stats.hearts + regenCount);
      updatedHeartsAt = new Date();
    }
  }

  const isNewDay = stats.todayDate !== today;
  const yesterday = getYesterdayDateString(today);
  const streakBroken =
    stats.lastActiveDate &&
    stats.lastActiveDate !== today &&
    stats.lastActiveDate !== yesterday;

  await ensureStarterCosmetics(userId);

  const needsAvailableSync =
    stats.totalXp > 0 && stats.availableXp === 0 && stats.totalXpSpent === 0;
  const syncedAvailableXp = needsAvailableSync
    ? Math.max(0, stats.totalXp - stats.totalXpSpent)
    : stats.availableXp;

  if (isNewDay || updatedHearts !== stats.hearts || streakBroken || needsAvailableSync) {
    await db
      .update(userStats)
      .set({
        hearts: updatedHearts,
        heartsUpdatedAt: updatedHeartsAt,
        todayDate: today,
        todayXp: isNewDay ? 0 : stats.todayXp,
        todayLessons: isNewDay ? 0 : stats.todayLessons,
        todayQuestions: isNewDay ? 0 : stats.todayQuestions,
        currentStreak: streakBroken ? 0 : stats.currentStreak,
        availableXp: syncedAvailableXp,
      })
      .where(eq(userStats.userId, userId));
    stats = (await db.select().from(userStats).where(eq(userStats.userId, userId)))[0];
  }

  // Ensure today's daily missions rows exist for this user
  const activeMissions = await db
    .select()
    .from(dailyMissions)
    .where(eq(dailyMissions.isActive, true));

  for (const m of activeMissions) {
    await db
      .insert(userMissions)
      .values({
        userId,
        missionId: m.id,
        missionDate: today,
        progress: 0,
        isCompleted: false,
        xpClaimed: false,
      })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
  }

  const todayUserMissions = await db
    .select({
      id: userMissions.id,
      missionId: dailyMissions.id,
      code: dailyMissions.code,
      title: dailyMissions.title,
      description: dailyMissions.description,
      missionType: dailyMissions.missionType,
      targetCount: dailyMissions.targetCount,
      xpBonus: dailyMissions.xpBonus,
      progress: userMissions.progress,
      isCompleted: userMissions.isCompleted,
      xpClaimed: userMissions.xpClaimed,
    })
    .from(userMissions)
    .innerJoin(dailyMissions, eq(userMissions.missionId, dailyMissions.id))
    .where(and(eq(userMissions.userId, userId), eq(userMissions.missionDate, today)));

  return { stats, missions: todayUserMissions };
}

export async function completeLessonTransaction(params: {
  userId: number;
  lessonId: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
}) {
  const { userId, lessonId, correctCount, wrongCount, totalQuestions } = params;
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString(today);

  return await db.transaction(async (tx) => {
    const lessonRows = await tx.select().from(lessons).where(eq(lessons.id, lessonId));
    const lesson = lessonRows[0];
    if (!lesson) {
      throw new Error('Pelajaran tidak ditemukan.');
    }

    const scorePercent =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 100;

    const existingProgressRows = await tx
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));
    const existingProgress = existingProgressRows[0];

    let earnedLessonXp = 0;
    const firstTimeRef = `lesson_first:${userId}:${lessonId}`;
    const practiceDailyRef = `lesson_practice:${userId}:${lessonId}:${today}`;

    if (!existingProgress || !existingProgress.xpAwarded) {
      const existingFirstTx = await tx
        .select({ id: xpTransactions.id })
        .from(xpTransactions)
        .where(eq(xpTransactions.referenceKey, firstTimeRef));

      if (existingFirstTx.length === 0) {
        await tx.insert(xpTransactions).values({
          userId,
          amount: lesson.xpReward,
          transactionType: 'earn',
          source: 'lesson_completion',
          description: `Menyelesaikan pelajaran "${lesson.title}"`,
          referenceId: String(lessonId),
          referenceKey: firstTimeRef,
        });
        earnedLessonXp = lesson.xpReward;
      }
    } else {
      const practiceBonus = 5;
      const existingPracticeTx = await tx
        .select({ id: xpTransactions.id })
        .from(xpTransactions)
        .where(eq(xpTransactions.referenceKey, practiceDailyRef));

      if (existingPracticeTx.length === 0) {
        await tx.insert(xpTransactions).values({
          userId,
          amount: practiceBonus,
          transactionType: 'earn',
          source: 'lesson_practice',
          description: `Latihan harian "${lesson.title}"`,
          referenceId: String(lessonId),
          referenceKey: practiceDailyRef,
        });
        earnedLessonXp = practiceBonus;
      }
    }

    if (!existingProgress) {
      await tx.insert(lessonProgress).values({
        userId,
        lessonId,
        status: 'completed',
        bestScore: scorePercent,
        correctCount,
        wrongCount,
        xpAwarded: true,
        completedAt: new Date(),
      });
    } else {
      await tx
        .update(lessonProgress)
        .set({
          status: 'completed',
          bestScore: Math.max(existingProgress.bestScore, scorePercent),
          correctCount: Math.max(existingProgress.correctCount, correctCount),
          wrongCount: Math.min(existingProgress.wrongCount, wrongCount),
          xpAwarded: true,
          completedAt: new Date(),
        })
        .where(eq(lessonProgress.id, existingProgress.id));
    }

    // Update user stats (streak + XP + daily counters)
    const statsRows = await tx.select().from(userStats).where(eq(userStats.userId, userId));
    let stats = statsRows[0];
    if (!stats) {
      await tx
        .insert(userStats)
        .values({ userId, todayDate: today })
        .onDuplicateKeyUpdate({ set: { id: sql`id` } });
      stats = (await tx.select().from(userStats).where(eq(userStats.userId, userId)))[0];
    }

    let nextStreak = stats.currentStreak;
    if (stats.lastActiveDate !== today) {
      if (stats.lastActiveDate === yesterday) {
        nextStreak = stats.currentStreak + 1;
      } else {
        nextStreak = 1;
      }
    } else if (nextStreak === 0) {
      nextStreak = 1;
    }

    const isSameToday = stats.todayDate === today;
    const nextTodayLessons = (isSameToday ? stats.todayLessons : 0) + 1;
    const nextTodayQuestions = (isSameToday ? stats.todayQuestions : 0) + correctCount;
    let nextTodayXp = (isSameToday ? stats.todayXp : 0) + earnedLessonXp;
    let bonusXpTotal = 0;

    // Update daily missions & claim mission bonus atomically
    const activeMissions = await tx
      .select()
      .from(dailyMissions)
      .where(eq(dailyMissions.isActive, true));

    const completedMissionTitles: string[] = [];

    for (const mission of activeMissions) {
      await tx
        .insert(userMissions)
        .values({
          userId,
          missionId: mission.id,
          missionDate: today,
          progress: 0,
          isCompleted: false,
          xpClaimed: false,
        })
        .onDuplicateKeyUpdate({ set: { id: sql`id` } });

      const umRows = await tx
        .select()
        .from(userMissions)
        .where(
          and(
            eq(userMissions.userId, userId),
            eq(userMissions.missionId, mission.id),
            eq(userMissions.missionDate, today),
          ),
        );
      const um = umRows[0];
      if (!um) continue;

      let progressVal = um.progress;
      if (mission.missionType === 'lessons') progressVal = nextTodayLessons;
      if (mission.missionType === 'xp') progressVal = nextTodayXp;
      if (mission.missionType === 'questions') progressVal = nextTodayQuestions;

      const clampedProgress = Math.min(mission.targetCount, progressVal);
      const isNowCompleted = clampedProgress >= mission.targetCount;
      let xpClaimed = um.xpClaimed;

      if (isNowCompleted && !um.xpClaimed) {
        const missionRef = `mission:${userId}:${mission.id}:${today}`;
        const existingMissionTx = await tx
          .select({ id: xpTransactions.id })
          .from(xpTransactions)
          .where(eq(xpTransactions.referenceKey, missionRef));
        if (existingMissionTx.length === 0) {
          await tx.insert(xpTransactions).values({
            userId,
            amount: mission.xpBonus,
            transactionType: 'earn',
            source: 'daily_mission',
            description: `Misi Harian: ${mission.title}`,
            referenceId: String(mission.id),
            referenceKey: missionRef,
          });
          bonusXpTotal += mission.xpBonus;
          nextTodayXp += mission.xpBonus;
          xpClaimed = true;
          completedMissionTitles.push(mission.title);
        }
      }

      await tx
        .update(userMissions)
        .set({
          progress: clampedProgress,
          isCompleted: isNowCompleted,
          xpClaimed,
        })
        .where(eq(userMissions.id, um.id));
    }

    // Check achievements
    const completedLessonsRes = await tx
      .select({ total: count() })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.status, 'completed')));
    const completedLessonsCount = completedLessonsRes[0]?.total ?? 0;

    const perfectLessonsRes = await tx
      .select({ total: count() })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.bestScore, 100)));
    const perfectLessonsCount = perfectLessonsRes[0]?.total ?? 0;

    // Count completed units
    const allLessonsInThisUnit = await tx
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.unitId, lesson.unitId));
    const unitLessonIds = allLessonsInThisUnit.map((l) => l.id);
    let completedUnitsCount = 0;
    if (unitLessonIds.length > 0) {
      const doneInUnit = await tx
        .select({ total: count() })
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, userId),
            inArray(lessonProgress.lessonId, unitLessonIds),
            eq(lessonProgress.status, 'completed'),
          ),
        );
      if ((doneInUnit[0]?.total ?? 0) >= unitLessonIds.length) {
        completedUnitsCount = 1;
      }
    }

    const preliminaryTotalXp = stats.totalXp + earnedLessonXp + bonusXpTotal;
    const allAchievements = await tx.select().from(achievements);
    const unlockedAchievements: { title: string; xpBonus: number }[] = [];

    for (const ach of allAchievements) {
      let qualifies = false;
      if (ach.ruleType === 'lessons_completed' && completedLessonsCount >= ach.ruleTarget) {
        qualifies = true;
      } else if (ach.ruleType === 'perfect_lessons' && perfectLessonsCount >= ach.ruleTarget) {
        qualifies = true;
      } else if (ach.ruleType === 'streak' && nextStreak >= ach.ruleTarget) {
        qualifies = true;
      } else if (ach.ruleType === 'total_xp' && preliminaryTotalXp >= ach.ruleTarget) {
        qualifies = true;
      } else if (ach.ruleType === 'units_completed' && completedUnitsCount >= ach.ruleTarget) {
        qualifies = true;
      }

      if (qualifies) {
        const insertedAchResult = await tx
          .insert(userAchievements)
          .values({
            userId,
            achievementId: ach.id,
          })
          .onDuplicateKeyUpdate({ set: { id: sql`id` } });

        if ((insertedAchResult as any).affectedRows > 0) {
          const achRef = `achievement:${userId}:${ach.id}`;
          const existingAchievementTx = await tx
            .select({ id: xpTransactions.id })
            .from(xpTransactions)
            .where(eq(xpTransactions.referenceKey, achRef));
          if (existingAchievementTx.length === 0) {
            await tx.insert(xpTransactions).values({
              userId,
              amount: ach.xpBonus,
              transactionType: 'earn',
              source: 'achievement',
              description: `Pencapaian terbuka: ${ach.title}`,
              referenceId: String(ach.id),
              referenceKey: achRef,
            });
            bonusXpTotal += ach.xpBonus;
            nextTodayXp += ach.xpBonus;
          }
          unlockedAchievements.push({ title: ach.title, xpBonus: ach.xpBonus });
        }
      }
    }

    const totalXpGained = earnedLessonXp + bonusXpTotal;
    const finalTotalXp = stats.totalXp + totalXpGained;
    const finalAvailableXp = stats.availableXp + totalXpGained;
    const finalWeeklyXp = stats.weeklyXp + totalXpGained;
    const finalLevel = computeLevel(finalTotalXp);

    await tx
      .update(userStats)
      .set({
        totalXp: finalTotalXp,
        availableXp: finalAvailableXp,
        weeklyXp: finalWeeklyXp,
        level: finalLevel,
        currentStreak: nextStreak,
        longestStreak: Math.max(stats.longestStreak, nextStreak),
        lastActiveDate: today,
        todayDate: today,
        todayXp: nextTodayXp,
        todayLessons: nextTodayLessons,
        todayQuestions: nextTodayQuestions,
      })
      .where(eq(userStats.userId, userId));

    const [updatedStats] = await tx.select().from(userStats).where(eq(userStats.userId, userId));

    await tx.insert(activityLogs).values({
      userId,
      action: 'lesson_completed',
      details: `Menyelesaikan pelajaran "${lesson.title}" dengan skor ${scorePercent}% (+${totalXpGained} XP)`,
    });

    return {
      xpEarned: earnedLessonXp,
      bonusXp: bonusXpTotal,
      totalXpGained,
      scorePercent,
      correctCount,
      wrongCount,
      stats: updatedStats,
      completedMissions: completedMissionTitles,
      unlockedAchievements,
    };
  });
}

export async function awardRefillHearts(userId: number) {
  await db
    .update(userStats)
    .set({
      hearts: sql`${userStats.maxHearts}`,
      heartsUpdatedAt: new Date(),
    })
    .where(eq(userStats.userId, userId));
  const [updated] = await db.select().from(userStats).where(eq(userStats.userId, userId));
  return updated;
}
