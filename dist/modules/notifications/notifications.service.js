"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const pagination_1 = require("../../common/utils/pagination");
let NotificationsService = class NotificationsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async list(userId, unreadOnly, limit, cursor) {
        const take = (0, pagination_1.clampLimit)(limit);
        const rows = await this.prisma.notification.findMany({
            where: {
                userId,
                ...(unreadOnly ? { readAt: null } : {}),
                ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
            },
            orderBy: { createdAt: 'desc' },
            take: take + 1,
        });
        const page = (0, pagination_1.toCursorPage)(rows, take, 'createdAt');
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
    async markRead(userId, id) {
        const notification = await this.prisma.notification.findFirst({ where: { id, userId } });
        if (!notification)
            throw new common_1.NotFoundException({ msg: 'Notifikasi tidak ditemukan.' });
        if (!notification.readAt) {
            await this.prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
        }
        const unreadCount = await this.prisma.notification.count({ where: { userId, readAt: null } });
        return { msg: 'Ditandai dibaca', data: { unreadCount } };
    }
    async markAllRead(userId) {
        await this.prisma.notification.updateMany({
            where: { userId, readAt: null },
            data: { readAt: new Date() },
        });
        return { msg: 'Semua notifikasi ditandai dibaca', data: { unreadCount: 0 } };
    }
    async getOrCreatePreferences(userId) {
        return this.prisma.notificationPreference.upsert({
            where: { userId },
            update: {},
            create: { userId },
        });
    }
    async updatePreferences(userId, dto) {
        await this.prisma.notificationPreference.upsert({
            where: { userId },
            update: dto,
            create: { userId, ...dto },
        });
        return { msg: 'Preferensi notifikasi diperbarui' };
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map