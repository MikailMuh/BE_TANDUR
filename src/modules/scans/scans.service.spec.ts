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
  it('returns LOW_CONFIDENCE with guidance when top confidence is under the general 0.70 threshold', async () => {
    const { service } = buildService();
    const result = await service.saveScan('u1', {
      plantId: 'p1',
      imageUrl: 'https://cdn.tandur.id/scan/a.webp',
      predictions: [{ label: 'BERCAK_DAUN', confidence: 0.41 }],
      capturedAt: '2026-08-11T06:12:00Z',
    });

    expect(result.data.status).toBe('LOW_CONFIDENCE');
    expect(result.data.primary).toBeNull();
    expect(result.data.guidance).toBeDefined();
  });

  it('applies the stricter 0.85 threshold to a SEHAT verdict even though it clears the general 0.70 one', async () => {
    const { service } = buildService();
    const result = await service.saveScan('u1', {
      plantId: 'p1',
      imageUrl: 'https://cdn.tandur.id/scan/a.webp',
      predictions: [{ label: 'SEHAT', confidence: 0.72 }],
      capturedAt: '2026-08-11T06:12:00Z',
    });

    expect(result.data.status).toBe('LOW_CONFIDENCE');
  });

  it('returns DONE with primary/alternatives sorted by confidence, filtered above 0.10 and capped at three', async () => {
    const { service } = buildService();
    const result = await service.saveScan('u1', {
      plantId: 'p1',
      imageUrl: 'https://cdn.tandur.id/scan/a.webp',
      predictions: [
        { label: 'SEHAT', confidence: 0.07 },
        { label: 'VIRUS_KUNING_KERITING', confidence: 0.72 },
        { label: 'BERCAK_DAUN', confidence: 0.18 },
      ],
      capturedAt: '2026-08-11T06:12:00Z',
    });

    expect(result.data.status).toBe('DONE');
    expect(result.data.primary?.label).toBe('VIRUS_KUNING_KERITING');
    expect(result.data.primary?.displayName).toBe('Virus Kuning Keriting');
    expect(result.data.primary?.alias).toBe('bule');
    // SEHAT at 0.07 is dropped: below the 0.10 display floor.
    expect(result.data.alternatives?.map((a: { label: string }) => a.label)).toEqual([
      'BERCAK_DAUN',
    ]);
    expect(result.data.disclaimer).toContain('dugaan awal');
  });
});
