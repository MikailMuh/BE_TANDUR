import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { clampLimit, toCursorPage } from '../../common/utils/pagination';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, unreadOnly?: boolean, limit?: string, cursor?: string) {
    const take = clampLimit(limit);
    const rows = await this.prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly ? { readAt: null } : {}),
        ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: take + 1,
    });
    const page = toCursorPage(rows, take, 'createdAt');
    const unreadCount = await this.prisma.notification.count({ where: { userId, readAt: null } });

    return {
      msg: 'Notifikasi',
      data: {
        unreadCount,
        items: page.items.map((n) => ({
          notificationId: n.id,
          type: n.type,
          title: n.title,
          body: n.body,
          payload: n.payload,
          readAt: n.readAt,
          createdAt: n.createdAt,
        })),
        nextCursor: page.nextCursor,
      },
    };
  }

  async markRead(userId: string, id: string) {
    const notification = await this.prisma.notification.findFirst({ where: { id, userId } });
    if (!notification) throw new NotFoundException({ msg: 'Notifikasi tidak ditemukan.' });
    if (!notification.readAt) {
      await this.prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
    }
    const unreadCount = await this.prisma.notification.count({ where: { userId, readAt: null } });
    return { msg: 'Ditandai dibaca', data: { unreadCount } };
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { msg: 'Semua notifikasi ditandai dibaca', data: { unreadCount: 0 } };
  }

  async getOrCreatePreferences(userId: string) {
    return this.prisma.notificationPreference.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  async updatePreferences(userId: string, dto: UpdatePreferencesDto) {
    await this.prisma.notificationPreference.upsert({
      where: { userId },
      update: dto,
      create: { userId, ...dto },
    });
    return { msg: 'Preferensi notifikasi diperbarui' };
  }
}
