import { NotFoundException } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('NotificationsService.markRead', () => {
  it('throws 404 for a notification belonging to someone else (or not found)', async () => {
    const prisma = { notification: { findFirst: jest.fn().mockResolvedValue(null) } };
    const service = new NotificationsService(prisma as unknown as PrismaService);
    await expect(service.markRead('u1', 'n1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('is idempotent: does not re-update an already-read notification', async () => {
    const prisma = {
      notification: {
        findFirst: jest.fn().mockResolvedValue({ id: 'n1', readAt: new Date() }),
        update: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
      },
    };
    const service = new NotificationsService(prisma as unknown as PrismaService);

    const result = await service.markRead('u1', 'n1');

    expect(prisma.notification.update).not.toHaveBeenCalled();
    expect(result.data.unreadCount).toBe(0);
  });
});
