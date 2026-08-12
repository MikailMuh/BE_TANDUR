import { GamificationService } from './gamification.service';
import { PrismaService } from '../../prisma/prisma.service';
import { wibDateString } from './wib-date.util';

function buildPrisma(profileOverrides: Record<string, unknown> = {}) {
  const profile = {
    userId: 'u1',
    totalXp: 0,
    level: 1,
    lives: 5,
    maxLives: 5,
    streakDays: 0,
    lastActivityDate: null as Date | null,
    nextLifeAt: null as Date | null,
    ...profileOverrides,
  };
  return {
    profile,
    prisma: {
      gamificationProfile: {
        upsert: jest.fn().mockImplementation(() => Promise.resolve(profile)),
        update: jest.fn().mockImplementation(({ data }) => {
          Object.assign(profile, data);
          return Promise.resolve(profile);
        }),
      },
      xpTransaction: { create: jest.fn() },
      $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
      badge: { findUnique: jest.fn() },
      userBadge: { findUnique: jest.fn(), upsert: jest.fn() },
    },
  };
}

describe('GamificationService', () => {
  describe('awardXp streak logic', () => {
    it('starts the streak at 1 on first-ever activity', async () => {
      const { prisma, profile } = buildPrisma();
      const service = new GamificationService(prisma as unknown as PrismaService);

      const result = await service.awardXp('u1', 10, 'LESSON_COMPLETED');

      expect(result.streakDays).toBe(1);
      expect(result.streakExtended).toBe(true);
      expect(profile.totalXp).toBe(10);
    });

    it('does not extend the streak twice on the same WIB day', async () => {
      const { prisma } = buildPrisma({
        streakDays: 3,
        lastActivityDate: new Date(`${wibDateString()}T00:00:00Z`),
      });
      const service = new GamificationService(prisma as unknown as PrismaService);

      const result = await service.awardXp('u1', 10, 'LESSON_COMPLETED');

      expect(result.streakDays).toBe(3);
      expect(result.streakExtended).toBe(false);
    });

    it('resets the streak to 1 after a gap of more than one day', async () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      const { prisma } = buildPrisma({ streakDays: 12, lastActivityDate: threeDaysAgo });
      const service = new GamificationService(prisma as unknown as PrismaService);

      const result = await service.awardXp('u1', 10, 'LESSON_COMPLETED');

      expect(result.streakDays).toBe(1);
      expect(result.streakExtended).toBe(true);
    });
  });

  describe('spendLife', () => {
    it('decrements lives and sets a regen timer when below max', async () => {
      const { prisma, profile } = buildPrisma({ lives: 3, maxLives: 5, nextLifeAt: null });
      const service = new GamificationService(prisma as unknown as PrismaService);

      const result = await service.spendLife('u1');

      expect(result.livesRemaining).toBe(2);
      expect(profile.lives).toBe(2);
      expect(result.nextLifeAt).not.toBeNull();
    });

    it('reports 0 remaining without going negative when already at 0 lives', async () => {
      const { prisma } = buildPrisma({ lives: 0, maxLives: 5, nextLifeAt: null });
      const service = new GamificationService(prisma as unknown as PrismaService);

      const result = await service.spendLife('u1');

      expect(result.livesRemaining).toBe(0);
    });

    it('regenerates lives that have accrued past nextLifeAt before spending', async () => {
      // Due 1h ago: within one 4h tick of "now", so exactly one life regenerates
      // (a due time >4h in the past would legitimately trigger a second tick too).
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const { prisma, profile } = buildPrisma({ lives: 2, maxLives: 5, nextLifeAt: oneHourAgo });
      const service = new GamificationService(prisma as unknown as PrismaService);

      const result = await service.spendLife('u1');

      // one life regenerated (2 -> 3), then one spent (3 -> 2)
      expect(result.livesRemaining).toBe(2);
      expect(profile.lives).toBe(2);
    });
  });
});

describe('GamificationService.buyStreakFreeze', () => {
  it('rejects when XP is insufficient', async () => {
    const { prisma } = buildPrisma({ totalXp: 120, streakFreezeCount: 0 });
    const service = new GamificationService(prisma as unknown as PrismaService);
    await expect(service.buyStreakFreeze('u1')).rejects.toMatchObject({
      response: { msg: 'XP tidak cukup. Butuh 200 XP, kamu punya 120 XP.' },
    });
  });

  it('rejects when already at max stock', async () => {
    const { prisma } = buildPrisma({ totalXp: 1000, streakFreezeCount: 2 });
    const service = new GamificationService(prisma as unknown as PrismaService);
    await expect(service.buyStreakFreeze('u1')).rejects.toMatchObject({
      response: { msg: 'Pelindung Runtutan sudah maksimal, tidak bisa beli lagi.' },
    });
  });

  it('deducts 200 XP and increments freeze count on success', async () => {
    const { prisma } = buildPrisma({ totalXp: 500, streakFreezeCount: 0 });
    (prisma.gamificationProfile.update as jest.Mock).mockResolvedValueOnce({
      streakFreezeCount: 1,
      totalXp: 300,
    });
    const service = new GamificationService(prisma as unknown as PrismaService);

    const result = await service.buyStreakFreeze('u1');

    expect(result.data).toEqual({ streakFreezeCount: 1, xpSpent: 200, totalXp: 300 });
  });
});
