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
exports.AdminContentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminContentService = class AdminContentService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getQueue(status, type) {
        if (type && type !== 'LESSON') {
            return { msg: 'Antrean konten', data: [] };
        }
        const lessons = await this.prisma.lesson.findMany({
            where: { ...(status ? { status } : {}) },
            include: { unit: { include: { level: true } } },
            orderBy: { createdAt: 'desc' },
        });
        return {
            msg: 'Antrean konten',
            data: lessons.map((l) => ({
                contentId: l.id,
                type: 'LESSON',
                title: l.title,
                levelCode: l.unit.level.code,
                author: 'Tim Konten',
                reviewedBy: l.reviewedBy,
                status: l.status,
                createdAt: l.createdAt,
            })),
        };
    }
    async publish(contentId, dto) {
        const lesson = await this.prisma.lesson.findUnique({ where: { id: contentId } });
        if (!lesson)
            throw new common_1.NotFoundException({ msg: 'Konten tidak ditemukan.' });
        if (!dto.reviewedBy) {
            throw new common_1.BadRequestException({
                msg: 'Konten wajib ditinjau ahli agronomi sebelum diterbitkan.',
            });
        }
        const updated = await this.prisma.lesson.update({
            where: { id: contentId },
            data: {
                status: 'PUBLISHED',
                reviewedBy: dto.reviewedBy,
                reviewNote: dto.reviewNote,
                publishedAt: new Date(),
            },
        });
        return {
            msg: 'Konten diterbitkan',
            data: { contentId, status: updated.status, publishedAt: updated.publishedAt },
        };
    }
};
exports.AdminContentService = AdminContentService;
exports.AdminContentService = AdminContentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminContentService);
//# sourceMappingURL=admin-content.service.js.map