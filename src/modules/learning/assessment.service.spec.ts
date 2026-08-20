import { AssessmentService } from './assessment.service';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { LearningService } from './learning.service';

function buildService() {
  const quizAttempts: { userId: string; quizId: string; passed: boolean }[] = [];
  const finalTestAttempts: { id: string; userId: string; testId: string; passed: boolean; submittedAt?: Date }[] = [];
  let totalXp = 0;

  const prisma = {
    quiz: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'q1',
        passThreshold: 80,
        unitId: 'u1',
        questions: [
          { id: 'q1_1', correctAnswer: 'A' },
          { id: 'q1_2', correctAnswer: 'B' },
        ],
      }),
    },
    quizAttempt: {
      findFirst: jest.fn().mockImplementation(({ where }) => {
        return Promise.resolve(
          quizAttempts.find(
            (a) => a.userId === where.userId && a.quizId === where.quizId && a.passed === where.passed,
          ) ?? null,
        );
      }),
      create: jest.fn().mockImplementation(({ data }) => {
        quizAttempts.push(data);
        return Promise.resolve(data);
      }),
    },
    finalTest: {
      findUnique: jest.fn().mockResolvedValue({
        id: 't1',
        passThreshold: 80,
        levelId: 'lvl1',
        questions: [
          { id: 't1_1', correctAnswer: 'A' },
          { id: 't1_2', correctAnswer: 'B' },
        ],
      }),
    },
    finalTestAttempt: {
      findUnique: jest.fn().mockImplementation(({ where }) => {
        return Promise.resolve(
          finalTestAttempts.find((a) => a.id === where.id) ?? {
            id: where.id,
            testId: 't1',
            userId: 'u1',
            submittedAt: null,
            expiresAt: new Date(Date.now() + 100000),
          },
        );
      }),
      findFirst: jest.fn().mockImplementation(({ where }) => {
        return Promise.resolve(
          finalTestAttempts.find(
            (a) => a.userId === where.userId && a.testId === where.testId && a.passed === where.passed,
          ) ?? null,
        );
      }),
      count: jest.fn().mockResolvedValue(1),
      update: jest.fn().mockImplementation(({ where, data }) => {
        const attempt = { id: where.id, userId: 'u1', testId: 't1', ...data };
        finalTestAttempts.push(attempt);
        return Promise.resolve(attempt);
      }),
    },
    unit: {
      findUnique: jest.fn().mockResolvedValue({ id: 'u1', levelId: 'lvl1', order: 1 }),
      findFirst: jest.fn().mockResolvedValue(null),
    },
    level: {
      findUnique: jest.fn().mockResolvedValue({ id: 'lvl1', commodity: 'CABAI', order: 1 }),
      findFirst: jest.fn().mockResolvedValue(null),
    },
  };

  const gamification = {
    awardXp: jest.fn().mockImplementation((_userId: string, amount: number) => {
      totalXp += amount;
      return Promise.resolve({
        totalXp,
        level: 1,
        xpToNextLevel: 200,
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
      });
    }),
    getLivesAvailable: jest.fn().mockResolvedValue(5),
    awardBadgeIfMissing: jest.fn().mockResolvedValue(null),
  };

  const learning = {
    markUnitCompletedIfDone: jest.fn().mockResolvedValue(true),
    markLevelCompleted: jest.fn().mockResolvedValue(undefined),
  };

  const service = new AssessmentService(
    prisma as unknown as PrismaService,
    gamification as unknown as GamificationService,
    learning as unknown as LearningService,
  );

  return { service, prisma, gamification, learning };
}

describe('AssessmentService duplicate XP prevention', () => {
  it('awards XP on first quiz pass and returns xpEarned: 0 on repeat pass', async () => {
    const { service, gamification } = buildService();
    const dto = {
      answers: [
        { questionId: 'q1_1', answer: 'A' },
        { questionId: 'q1_2', answer: 'B' },
      ],
    };

    // First quiz submission passing: awards 50 XP
    const firstResult = await service.submitUnitQuiz('u1', 'q1', dto);
    expect(firstResult.data.passed).toBe(true);
    expect(firstResult.data.xpEarned).toBe(50);
    expect(firstResult.data.totalXp).toBe(50);
    expect(gamification.awardXp).toHaveBeenCalledTimes(1);

    // Second quiz submission passing: returns xpEarned: 0 and current totalXp
    const secondResult = await service.submitUnitQuiz('u1', 'q1', dto);
    expect(secondResult.data.passed).toBe(true);
    expect(secondResult.data.xpEarned).toBe(0);
    expect(secondResult.data.totalXp).toBe(50);
    expect(gamification.awardXp).toHaveBeenCalledTimes(1);
    expect(gamification.getOrCreateProfile).toHaveBeenCalledWith('u1');
  });

  it('awards XP on first final test pass and returns xpEarned: 0 on repeat pass', async () => {
    const { service, gamification } = buildService();
    const dto = {
      attemptId: 'att1',
      answers: [
        { questionId: 't1_1', answer: 'A' },
        { questionId: 't1_2', answer: 'B' },
      ],
    };

    // First final test submission passing: awards 200 XP
    const firstResult = await service.submitFinalTest('u1', 't1', dto);
    expect(firstResult.data.passed).toBe(true);
    expect(firstResult.data.xpEarned).toBe(200);
    expect(firstResult.data.totalXp).toBe(200);
    expect(gamification.awardXp).toHaveBeenCalledTimes(1);

    // Second final test submission passing: returns xpEarned: 0 and current totalXp
    const secondResult = await service.submitFinalTest('u1', 't1', { ...dto, attemptId: 'att2' });
    expect(secondResult.data.passed).toBe(true);
    expect(secondResult.data.xpEarned).toBe(0);
    expect(secondResult.data.totalXp).toBe(200);
    expect(gamification.awardXp).toHaveBeenCalledTimes(1);
    expect(gamification.getOrCreateProfile).toHaveBeenCalledWith('u1');
  });
});
