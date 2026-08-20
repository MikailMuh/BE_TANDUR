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
exports.AdminModerationService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminModerationService = class AdminModerationService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getReportsQueue(status) {
        const reports = await this.prisma.report.findMany({
            where: { ...(status ? { status } : {}) },
            orderBy: { createdAt: 'desc' },
        });
        const withCounts = await Promise.all(reports.map(async (r) => {
            const reporterCount = await this.prisma.report.count({
                where: { targetType: r.targetType, targetId: r.targetId },
            });
            const excerpt = await this.getExcerpt(r.targetType, r.targetId);
            return {
                reportId: r.id,
                targetType: r.targetType,
                targetId: r.targetId,
                excerpt,
                reason: r.reason,
                reporterCount,
                status: r.status,
                createdAt: r.createdAt,
            };
        }));
        return { msg: 'Antrean laporan', data: withCounts };
    }
    async resolveReport(reportId, dto) {
        const report = await this.prisma.report.findUnique({ where: { id: reportId } });
        if (!report)
            throw new common_1.NotFoundException({ msg: 'Laporan tidak ditemukan.' });
        if (report.status === 'RESOLVED') {
            throw new common_1.BadRequestException({ msg: 'Laporan sudah diselesaikan.' });
        }
        if (dto.action === 'REMOVE_CONTENT') {
            await this.removeContent(report.targetType, report.targetId);
        }
        await this.prisma.report.update({
            where: { id: reportId },
            data: {
                status: 'RESOLVED',
                resolutionAction: dto.action,
                resolutionNote: dto.note,
                resolvedAt: new Date(),
            },
        });
        return {
            msg: 'Laporan diselesaikan',
            data: { reportId, action: dto.action, status: 'RESOLVED' },
        };
    }
    async getScanFlagsQueue(status, commodity) {
        const flags = await this.prisma.scanFlag.findMany({
            where: {
                ...(status ? { status } : {}),
                ...(commodity ? { scan: { plant: { commodity } } } : {}),
            },
            include: { scan: true },
            orderBy: { createdAt: 'desc' },
        });
        return {
            msg: 'Antrean penandaan',
            data: flags.map((f) => {
                const predictions = f.scan.predictions;
                return {
                    flagId: f.id,
                    scanId: f.scanId,
                    imageUrl: f.scan.imageUrl,
                    modelLabel: predictions[0]?.label,
                    modelConfidence: predictions[0]?.confidence,
                    userGuess: f.userGuess,
                    note: f.note,
                    modelVersion: f.scan.modelVersion,
                    createdAt: f.createdAt,
                };
            }),
        };
    }
    async resolveScanFlag(flagId, dto) {
        const flag = await this.prisma.scanFlag.findUnique({ where: { id: flagId } });
        if (!flag)
            throw new common_1.NotFoundException({ msg: 'Penandaan tidak ditemukan.' });
        if (flag.status === 'RESOLVED') {
            throw new common_1.BadRequestException({ msg: 'Penandaan sudah diselesaikan.' });
        }
        await this.prisma.scanFlag.update({
            where: { id: flagId },
            data: {
                status: 'RESOLVED',
                verdict: dto.verdict,
                correctLabel: dto.correctLabel,
                addToTrainingSet: dto.addToTrainingSet ?? false,
                resolvedAt: new Date(),
            },
        });
        return {
            msg: 'Penandaan diselesaikan',
            data: { flagId, addedToTrainingSet: dto.addToTrainingSet ?? false },
        };
    }
    async getExcerpt(targetType, targetId) {
        if (targetType === 'QUESTION') {
            const q = await this.prisma.question.findUnique({ where: { id: targetId } });
            return q?.title ?? '';
        }
        const r = await this.prisma.reply.findUnique({ where: { id: targetId } });
        return r?.body.slice(0, 140) ?? '';
    }
    async removeContent(targetType, targetId) {
        if (targetType === 'QUESTION') {
            await this.prisma.question.update({
                where: { id: targetId },
                data: { deletedAt: new Date() },
            });
        }
        else {
            await this.prisma.reply.update({ where: { id: targetId }, data: { deletedAt: new Date() } });
        }
    }
};
exports.AdminModerationService = AdminModerationService;
exports.AdminModerationService = AdminModerationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminModerationService);
//# sourceMappingURL=admin-moderation.service.js.map