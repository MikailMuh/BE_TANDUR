import { ConflictException, NotFoundException } from '@nestjs/common';
import { DiscussionsService } from './discussions.service';
import { PrismaService } from '../../prisma/prisma.service';

function buildService() {
  const prisma = {
    scan: { findFirst: jest.fn() },
    discussion: { create: jest.fn(), findFirst: jest.fn() },
    message: { count: jest.fn().mockResolvedValue(3), findFirst: jest.fn(), update: jest.fn() },
  };
  const service = new DiscussionsService(prisma as unknown as PrismaService);
  return { service, prisma };
}

describe('DiscussionsService.start', () => {
  it('throws 404 when the scan does not belong to the user', async () => {
    const { service, prisma } = buildService();
    prisma.scan.findFirst.mockResolvedValue(null);
    await expect(service.start('u1', 'scan1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws a conflict carrying the existing discussionId when one already exists', async () => {
    const { service, prisma } = buildService();
    prisma.scan.findFirst.mockResolvedValue({
      id: 'scan1',
      discussion: { id: 'disc1' },
      plant: { commodity: 'CABAI', plantedAt: new Date() },
      predictions: [],
      capturedAt: new Date(),
    });

    await expect(service.start('u1', 'scan1')).rejects.toBeInstanceOf(ConflictException);
    try {
      await service.start('u1', 'scan1');
    } catch (err) {
      expect((err as ConflictException).getResponse()).toMatchObject({
        msg: 'Pindai ini sudah punya diskusi.',
        data: { discussionId: 'disc1' },
      });
    }
  });

  it('creates a discussion with context from the scan when none exists yet', async () => {
    const { service, prisma } = buildService();
    const plantedAt = new Date('2026-06-30T00:00:00Z');
    prisma.scan.findFirst.mockResolvedValue({
      id: 'scan1',
      discussion: null,
      plant: { commodity: 'CABAI', plantedAt },
      predictions: [{ label: 'ANTRAKNOSA', confidence: 0.72 }],
      capturedAt: new Date('2026-08-11T06:12:00Z'),
    });
    prisma.discussion.create.mockResolvedValue({ id: 'disc1' });

    const result = await service.start('u1', 'scan1');

    expect(result.data.discussionId).toBe('disc1');
    expect(result.data.context.commodity).toBe('CABAI');
    expect(result.data.context.diagnosis).toBe('ANTRAKNOSA');
  });
});

describe('DiscussionsService.getQuota', () => {
  it('reports remaining as dailyLimit minus used, floored at 0', async () => {
    const { service } = buildService();
    const result = await service.getQuota('u1');
    expect(result.data).toMatchObject({ dailyLimit: 15, usedToday: 3, remaining: 12 });
  });
});
