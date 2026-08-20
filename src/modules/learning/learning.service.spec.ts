import { LearningService } from './learning.service';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';

function buildService() {
  const lessonProgressMap = new Map<string, { userId: string; lessonId: string; status: string }>();
  let totalXp = 0;

  const prisma = {
    lesson: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'l1',
        type: 'CARD',
        xpReward: 10,
        unitId: 'unit1',
        order: 1,
      }),
      findFirst: jest.fn().mockResolvedValue(null),
      findMany: jest.fn().mockResolvedValue([{ id: 'l1' }]),
    },
    lessonProgress: {
      findUnique: jest.fn().mockImplementation(({ where }) => {
        const key = `${where.userId_lessonId.userId}_${where.userId_lessonId.lessonId}`;
        return Promise.resolve(lessonProgressMap.get(key) ?? null);
      }),
      upsert: jest.fn().mockImplementation(({ where, update, create }) => {
        const key = `${where.userId_lessonId.userId}_${where.userId_lessonId.lessonId}`;
        const existing = lessonProgressMap.get(key);
        const record = existing
          ? { ...existing, ...update }
          : { ...create };
        lessonProgressMap.set(key, record);
        return Promise.resolve(record);
      }),
      count: jest.fn().mockResolvedValue(1),
    },
    userUnitProgress: {
      upsert: jest.fn().mockResolvedValue({}),
    },
  };

  const gamification = {
    awardXp: jest.fn().mockImplementation((_userId: string, amount: number) => {
      totalXp += amount;
      return Promise.resolve({
        totalXp,
        level: 1,
        xpToNextLevel: 240,
        streakDays: 1,
        streakExtended: true,
      });
    }),
    getOrCreateProfile: jest.fn().mockImplementation((userId: string) => {
      return Promise.resolve({
        userId,
        totalXp,
        level: 1,
        lives: 5,
        maxLives: 5,
        streakDays: 1,
        streakFreezeCount: 0,
      });
    }),
  };

  const service = new LearningService(
    prisma as unknown as PrismaService,
    gamification as unknown as GamificationService,
  );

  return { service, prisma, gamification, lessonProgressMap };
}

describe('LearningService.completeLesson', () => {
  it('awards XP on first completion and prevents duplicate XP on repeat completion', async () => {
    const { service, gamification } = buildService();

    // First completion: should award 10 XP
    const firstResult = await service.completeLesson('u1', 'l1', {});

    expect(firstResult.data.xpEarned).toBe(10);
    expect(firstResult.data.totalXp).toBe(10);
    expect(gamification.awardXp).toHaveBeenCalledTimes(1);

    // Second completion: should NOT award XP, returns xpEarned: 0 and current totalXp
    const secondResult = await service.completeLesson('u1', 'l1', {});

    expect(secondResult.data.xpEarned).toBe(0);
    expect(secondResult.data.totalXp).toBe(10);
    expect(gamification.awardXp).toHaveBeenCalledTimes(1); // Still 1 call, not called again
    expect(gamification.getOrCreateProfile).toHaveBeenCalledWith('u1');
  });
});
