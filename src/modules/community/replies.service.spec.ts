import { BadRequestException } from '@nestjs/common';
import { RepliesService } from './replies.service';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';

function buildService() {
  const prisma = {
    question: { findFirst: jest.fn(), update: jest.fn() },
    reply: { findUnique: jest.fn(), create: jest.fn(), count: jest.fn(), update: jest.fn() },
    $transaction: jest.fn((ops: unknown[]) => Promise.all(ops)),
  };
  const gamification = { awardXp: jest.fn() };
  const service = new RepliesService(
    prisma as unknown as PrismaService,
    gamification as unknown as GamificationService,
  );
  return { service, prisma, gamification };
}

describe('RepliesService.create', () => {
  it('rejects a reply to a depth-2 parent with DEPTH_LIMIT_REACHED', async () => {
    const { service, prisma } = buildService();
    prisma.question.findFirst.mockResolvedValue({ id: 'q1' });
    prisma.reply.findUnique.mockResolvedValue({ id: 'parent1', depth: 2 });

    await expect(
      service.create('u1', 'q1', { body: '1234567890', parentId: 'parent1' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('allows a reply to a depth-1 parent, creating it at depth 2', async () => {
    const { service, prisma } = buildService();
    prisma.question.findFirst.mockResolvedValue({ id: 'q1' });
    prisma.reply.findUnique.mockResolvedValue({ id: 'parent1', depth: 1 });
    prisma.reply.create.mockResolvedValue({ id: 'reply1', depth: 2 });

    const result = await service.create('u1', 'q1', { body: '1234567890', parentId: 'parent1' });

    expect(result.data.depth).toBe(2);
    expect(prisma.reply.create.mock.calls[0][0].data.depth).toBe(2);
  });

  it('rejects deleting a reply that still has children', async () => {
    const { service, prisma } = buildService();
    prisma.reply.findUnique.mockResolvedValue({ id: 'r1', authorId: 'u1', deletedAt: null });
    prisma.reply.count.mockResolvedValue(2);

    await expect(service.remove('u1', 'r1')).rejects.toMatchObject({
      response: { msg: 'Tidak bisa menghapus balasan yang punya balasan lanjutan.' },
    });
  });
});
