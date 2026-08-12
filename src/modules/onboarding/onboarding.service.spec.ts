import { OnboardingService } from './onboarding.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('OnboardingService', () => {
  it('suggests the first level of the first chosen commodity and routes to /kelas when the user has not farmed', async () => {
    const prisma = {
      user: { update: jest.fn() },
      level: { findFirst: jest.fn().mockResolvedValue({ id: 'level-1' }) },
    };
    const service = new OnboardingService(prisma as unknown as PrismaService);

    const result = await service.complete('u1', {
      commodities: ['CABAI'] as never,
      hasFarmed: false,
    });

    expect(prisma.level.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { commodity: 'CABAI' } }),
    );
    expect(result.data.suggestedLevelId).toBe('level-1');
    expect(result.data.startRoute).toBe('/kelas');
  });

  it('routes to /periksa/tanaman when the user has already farmed', async () => {
    const prisma = {
      user: { update: jest.fn() },
      level: { findFirst: jest.fn().mockResolvedValue(null) },
    };
    const service = new OnboardingService(prisma as unknown as PrismaService);

    const result = await service.complete('u1', {
      commodities: ['PADI'] as never,
      hasFarmed: true,
    });

    expect(result.data.startRoute).toBe('/periksa/tanaman');
    expect(result.data.suggestedLevelId).toBeNull();
  });
});
