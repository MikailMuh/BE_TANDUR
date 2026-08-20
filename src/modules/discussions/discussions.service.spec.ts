import { ConflictException, NotFoundException } from '@nestjs/common';
import { DiscussionsService } from './discussions.service';
import { PrismaService } from '../../prisma/prisma.service';

function buildService() {
  const prisma = {
    scan: { findFirst: jest.fn() },
    discussion: { create: jest.fn(), findFirst: jest.fn() },
    message: {
      count: jest.fn().mockResolvedValue(3),
      findFirst: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      create: jest.fn().mockResolvedValue({ id: 'm1', createdAt: new Date() }),
      update: jest.fn(),
    },
    visionModel: { findUnique: jest.fn() },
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

describe('DiscussionsService.streamMessage (scanLabel confidence thresholding)', () => {
  const mockRes = () => ({
    setHeader: jest.fn(),
    flushHeaders: jest.fn(),
    write: jest.fn(),
    end: jest.fn(),
  });

  it('sends scanLabel as null when confidence is below the VisionModel threshold', async () => {
    const { service, prisma } = buildService();
    const res = mockRes();
    prisma.message.count.mockResolvedValue(0);
    prisma.discussion.findFirst.mockResolvedValue({
      id: 'disc1',
      userId: 'u1',
      scan: {
        modelVersion: '1.0.0',
        plant: { commodity: 'PADI' },
        predictions: [{ label: 'BLAS_DAUN', confidence: 0.35 }],
      },
    });
    prisma.visionModel.findUnique.mockResolvedValue({
      commodity: 'PADI',
      version: '1.0.0',
      confidenceThreshold: 0.7,
    });

    const askSpy = jest
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .spyOn(service as any, 'askAiService')
      .mockResolvedValue({
        answer: { answer: 'Jawaban', citations: [], grounded: true, provider: 'ai', usage: {} },
        latencyMs: 50,
      });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await service.streamMessage(res as any, 'u1', 'disc1', 'Ini bahaya nggak?');

    expect(askSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'PADI',
        scanLabel: null,
        question: 'Ini bahaya nggak?',
      }),
    );
  });

  it('sends scanLabel when confidence meets or exceeds the VisionModel threshold', async () => {
    const { service, prisma } = buildService();
    const res = mockRes();
    prisma.message.count.mockResolvedValue(0);
    prisma.discussion.findFirst.mockResolvedValue({
      id: 'disc1',
      userId: 'u1',
      scan: {
        modelVersion: '1.0.0',
        plant: { commodity: 'PADI' },
        predictions: [{ label: 'BLAS_DAUN', confidence: 0.85 }],
      },
    });
    prisma.visionModel.findUnique.mockResolvedValue({
      commodity: 'PADI',
      version: '1.0.0',
      confidenceThreshold: 0.7,
    });

    const askSpy = jest
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .spyOn(service as any, 'askAiService')
      .mockResolvedValue({
        answer: { answer: 'Jawaban', citations: [], grounded: true, provider: 'ai', usage: {} },
        latencyMs: 50,
      });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await service.streamMessage(res as any, 'u1', 'disc1', 'Ini bahaya nggak?');

    expect(askSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'PADI',
        scanLabel: 'BLAS_DAUN',
        question: 'Ini bahaya nggak?',
      }),
    );
  });

  it('sends scanLabel as null when matching VisionModel is not found', async () => {
    const { service, prisma } = buildService();
    const res = mockRes();
    prisma.message.count.mockResolvedValue(0);
    prisma.discussion.findFirst.mockResolvedValue({
      id: 'disc1',
      userId: 'u1',
      scan: {
        modelVersion: '1.0.0',
        plant: { commodity: 'PADI' },
        predictions: [{ label: 'BLAS_DAUN', confidence: 0.85 }],
      },
    });
    prisma.visionModel.findUnique.mockResolvedValue(null);

    const askSpy = jest
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .spyOn(service as any, 'askAiService')
      .mockResolvedValue({
        answer: { answer: 'Jawaban', citations: [], grounded: true, provider: 'ai', usage: {} },
        latencyMs: 50,
      });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await service.streamMessage(res as any, 'u1', 'disc1', 'Ini bahaya nggak?');

    expect(askSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        commodity: 'PADI',
        scanLabel: null,
      }),
    );
  });
});
