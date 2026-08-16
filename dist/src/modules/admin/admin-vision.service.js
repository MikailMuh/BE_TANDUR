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
exports.AdminVisionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminVisionService = class AdminVisionService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getMetrics(commodity, from, to) {
        const model = await this.prisma.visionModel.findFirst({
            where: { commodity },
            orderBy: { releasedAt: 'desc' },
        });
        const dateFilter = {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(to) } : {}),
        };
        const scans = await this.prisma.scan.findMany({
            where: {
                plant: { commodity },
                ...(from || to ? { createdAt: dateFilter } : {}),
            },
        });
        const totalScans = scans.length;
        const lowConfidenceCount = scans.filter((s) => s.status === 'LOW_CONFIDENCE').length;
        const flaggedWrongCount = await this.prisma.scanFlag.count({
            where: { scan: { plant: { commodity } }, verdict: 'MODEL_WRONG' },
        });
        const flagCount = await this.prisma.scanFlag.count({
            where: { scan: { plant: { commodity } } },
        });
        const labelCounts = new Map();
        let inferenceMsSum = 0;
        let inferenceMsCount = 0;
        for (const s of scans) {
            const predictions = s.predictions;
            const label = predictions[0]?.label;
            if (label)
                labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1);
            if (s.inferenceMs) {
                inferenceMsSum += s.inferenceMs;
                inferenceMsCount += 1;
            }
        }
        return {
            msg: 'Metrik model',
            data: {
                commodity,
                modelVersion: model?.version ?? null,
                totalScans,
                lowConfidenceRate: totalScans
                    ? Math.round((lowConfidenceCount / totalScans) * 100) / 100
                    : 0,
                flagRate: totalScans ? Math.round((flagCount / totalScans) * 100) / 100 : 0,
                flaggedWrongCount,
                labelDistribution: [...labelCounts.entries()].map(([label, count]) => ({ label, count })),
                avgInferenceMs: inferenceMsCount ? Math.round(inferenceMsSum / inferenceMsCount) : 0,
            },
        };
    }
    async publishModel(dto) {
        if (!dto.sha256 || dto.sha256.length < 8) {
            throw new common_1.BadRequestException({ msg: 'Checksum tidak cocok dengan berkas.' });
        }
        const model = await this.prisma.visionModel.create({
            data: {
                commodity: dto.commodity,
                version: dto.version,
                fileUrl: dto.fileUrl,
                sha256: dto.sha256,
                bytes: dto.bytes ?? 0,
                labels: dto.labels,
                confidenceThreshold: dto.confidenceThreshold ?? 0.7,
                healthyConfidenceThreshold: dto.healthyConfidenceThreshold ?? 0.85,
                inputDtype: dto.inputDtype ?? 'float32',
                fieldTestAccuracy: dto.fieldTestAccuracy,
                note: dto.note,
                rolloutPercent: 10,
            },
        });
        return {
            msg: 'Versi model diterbitkan',
            data: { version: model.version, rolloutPercent: model.rolloutPercent },
        };
    }
};
exports.AdminVisionService = AdminVisionService;
exports.AdminVisionService = AdminVisionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminVisionService);
//# sourceMappingURL=admin-vision.service.js.map