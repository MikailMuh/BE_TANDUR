import { ScansService } from './scans.service';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { PlantsService } from '../plants/plants.service';

function buildService() {
  const plant = { id: 'p1', plantedAt: new Date('2026-06-30T00:00:00Z') };
  const prisma = {
    scan: {
      create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'scan1', ...data })),
      count: jest.fn().mockResolvedValue(1),
    },
  };
  const gamification = { awardXp: jest.fn() };
  const plants = { findOneOrThrow: jest.fn().mockResolvedValue(plant) };
  const service = new ScansService(
    prisma as unknown as PrismaService,
    gamification as unknown as GamificationService,
    plants as unknown as PlantsService,
  );
  return { service, prisma, gamification, plants };
}

describe('ScansService.saveScan', () => {
  it('returns LOW_CONFIDENCE with guidance when top confidence is under 60%', async () => {
    const { service } = buildService();
    const result = await service.saveScan('u1', {
      plantId: 'p1',
      imageUrl: 'https://cdn.tandur.id/scan/a.webp',
      predictions: [{ label: 'ANTRAKNOSA', confidence: 0.41 }],
      capturedAt: '2026-08-11T06:12:00Z',
    });

    expect(result.data.status).toBe('LOW_CONFIDENCE');
    expect(result.data.primary).toBeNull();
    expect(result.data.guidance).toBeDefined();
  });

  it('returns DONE with primary/alternatives sorted by confidence when top is >=60%', async () => {
    const { service } = buildService();
    const result = await service.saveScan('u1', {
      plantId: 'p1',
      imageUrl: 'https://cdn.tandur.id/scan/a.webp',
      predictions: [
        { label: 'SEHAT', confidence: 0.07 },
        { label: 'ANTRAKNOSA', confidence: 0.72 },
        { label: 'BERCAK_DAUN_CERCOSPORA', confidence: 0.18 },
      ],
      capturedAt: '2026-08-11T06:12:00Z',
    });

    expect(result.data.status).toBe('DONE');
    expect(result.data.primary?.label).toBe('ANTRAKNOSA');
    expect(result.data.primary?.displayName).toBe('Antraknosa');
    expect(result.data.alternatives?.map((a: { label: string }) => a.label)).toEqual([
      'BERCAK_DAUN_CERCOSPORA',
      'SEHAT',
    ]);
    expect(result.data.disclaimer).toContain('dugaan awal');
  });
});
