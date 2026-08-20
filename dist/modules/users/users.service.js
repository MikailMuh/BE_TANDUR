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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = require("bcrypt");
const prisma_service_1 = require("../../prisma/prisma.service");
const storage_service_1 = require("../../common/storage/storage.service");
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
const ACCOUNT_DELETION_GRACE_DAYS = 30;
let UsersService = class UsersService {
    constructor(prisma, storage) {
        this.prisma = prisma;
        this.storage = storage;
    }
    async getMe(userId) {
        const user = await this.findOrThrow(userId);
        return {
            msg: 'Profil',
            data: {
                userId: user.id,
                fullName: user.fullName,
                email: user.email,
                avatarUrl: user.avatarUrl,
                roles: user.roles,
                province: user.province,
                district: user.district,
                commodities: user.commodities,
                reputation: user.reputation,
                joinedAt: user.createdAt,
            },
        };
    }
    async updateMe(userId, dto) {
        const user = await this.prisma.user.update({ where: { id: userId }, data: dto });
        return { msg: 'Profil diperbarui', data: { userId: user.id, fullName: user.fullName } };
    }
    async uploadAvatar(userId, file) {
        if (!file) {
            throw new common_1.BadRequestException({ msg: 'Berkas foto wajib diunggah.' });
        }
        if (file.size > AVATAR_MAX_BYTES) {
            throw new common_1.BadRequestException({ msg: 'Ukuran file maksimal 2 MB.' });
        }
        const ext = (file.mimetype.split('/')[1] ?? 'webp').replace('jpeg', 'jpg');
        const path = `avatars/${userId}.${ext}`;
        const avatarUrl = await this.storage.uploadBuffer(path, file.buffer, file.mimetype);
        await this.prisma.user.update({ where: { id: userId }, data: { avatarUrl } });
        return { msg: 'Foto profil diperbarui', data: { avatarUrl } };
    }
    async registerDevice(userId, dto) {
        await this.prisma.device.upsert({
            where: { userId_fcmToken: { userId, fcmToken: dto.fcmToken } },
            update: { platform: dto.platform },
            create: { userId, fcmToken: dto.fcmToken, platform: dto.platform },
        });
        return { msg: 'Perangkat terdaftar' };
    }
    async deleteMe(userId, password) {
        const user = await this.findOrThrow(userId);
        if (!user.passwordHash) {
            throw new common_1.ForbiddenException({ msg: 'Password salah.' });
        }
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            throw new common_1.ForbiddenException({ msg: 'Password salah.' });
        }
        const scheduledFor = new Date();
        scheduledFor.setDate(scheduledFor.getDate() + ACCOUNT_DELETION_GRACE_DAYS);
        await this.prisma.user.update({
            where: { id: userId },
            data: { deletionRequestedAt: new Date(), deletionScheduledFor: scheduledFor },
        });
        return { msg: 'Akun dijadwalkan dihapus dalam 30 hari.' };
    }
    async findOrThrow(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException({ msg: 'Pengguna tidak ditemukan.' });
        return user;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        storage_service_1.StorageService])
], UsersService);
//# sourceMappingURL=users.service.js.map