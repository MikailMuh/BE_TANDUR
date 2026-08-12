import { BadRequestException } from '@nestjs/common';
import { AdminModerationService } from './admin-moderation.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('AdminModerationService.resolveReport', () => {
  it('rejects re-resolving an already-resolved report', async () => {
    const prisma = {
      report: {
        findUnique: jest.fn().mockResolvedValue({ id: 'r1', status: 'RESOLVED' }),
        update: jest.fn(),
      },
    };
    const service = new AdminModerationService(prisma as unknown as PrismaService);

    await expect(service.resolveReport('r1', { action: 'DISMISS' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('soft-deletes the reply when action is REMOVE_CONTENT', async () => {
    const prisma = {
      report: {
        findUnique: jest
          .fn()
          .mockResolvedValue({ id: 'r1', status: 'OPEN', targetType: 'REPLY', targetId: 'rep1' }),
        update: jest.fn(),
      },
      reply: { update: jest.fn() },
    };
    const service = new AdminModerationService(prisma as unknown as PrismaService);

    await service.resolveReport('r1', {
      action: 'REMOVE_CONTENT',
      note: 'Anjuran dosis berbahaya',
    });

    expect(prisma.reply.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'rep1' }, data: { deletedAt: expect.any(Date) } }),
    );
  });
});
