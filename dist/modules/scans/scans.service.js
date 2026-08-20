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
exports.ScansService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const gamification_service_1 = require("../gamification/gamification.service");
const plants_service_1 = require("../plants/plants.service");
const plant_phase_util_1 = require("../plants/plant-phase.util");
const label_info_1 = require("./label-info");
const pagination_1 = require("../../common/utils/pagination");
const LOW_CONFIDENCE_THRESHOLD = 0.7;
const HEALTHY_LOW_CONFIDENCE_THRESHOLD = 0.85;
const DISPLAY_CONFIDENCE_FLOOR = 0.1;
const MAX_DISPLAYED_PREDICTIONS = 3;
const SUGGESTED_PROMPTS = [
    'Ini bahaya nggak?',
    'Bisa menular ke tanaman lain?',
    'Berapa lama sampai pulih?',
];
const SCAN_DISCLAIMER = 'Ini dugaan awal dari foto, bukan pemeriksaan langsung.';
const DAILY_SCAN_SAVE_LIMIT = 30;
let ScansService = class ScansService {
    constructor(prisma, gamification, plants) {
        this.prisma = prisma;
        this.gamification = gamification;
        this.plants = plants;
    }
    async saveScan(userId, dto) {
        const plant = await this.plants.findOneOrThrow(userId, dto.plantId);
        await this.assertUnderDailySaveLimit(userId);
        const sorted = [...dto.predictions]
            .sort((a, b) => b.confidence - a.confidence)
            .map((p) => ({ label: p.label, confidence: p.confidence }));
        const top = sorted[0];
        const threshold = top.label === 'SEHAT' ? HEALTHY_LOW_CONFIDENCE_THRESHOLD : LOW_CONFIDENCE_THRESHOLD;
        const status = top.confidence < threshold ? 'LOW_CONFIDENCE' : 'DONE';
        const scan = await this.prisma.scan.create({
            data: {
                plantId: dto.plantId,
                userId,
                imageUrl: dto.imageUrl,
                modelVersion: dto.modelVersion,
                inferenceMs: dto.inferenceMs,
                status,
                predictions: sorted,
                capturedAt: new Date(dto.capturedAt),
            },
        });
        const dap = (0, plant_phase_util_1.daysAfterPlanting)(plant.plantedAt, scan.capturedAt);
        await this.awardFirstDailyScanXp(userId);
        if (status === 'LOW_CONFIDENCE') {
            return {
                msg: 'Keyakinan rendah',
                data: {
                    scanId: scan.id,
                    status,
                    primary: null,
                    guidance: {
                        title: 'Fotonya belum cukup jelas',
                        tips: [
                            'Satu helai daun saja',
                            'Latar polos, misalnya kertas',
                            'Cahaya dari samping, jangan melawan matahari',
                        ],
                    },
                    canDiscuss: true,
                },
            };
        }
        const info = (0, label_info_1.labelInfo)(top.label);
        const displayed = sorted
            .filter((p) => p.confidence > DISPLAY_CONFIDENCE_FLOOR)
            .slice(0, MAX_DISPLAYED_PREDICTIONS);
        return {
            msg: 'Hasil tersimpan',
            data: {
                scanId: scan.id,
                status,
                plantId: dto.plantId,
                daysAfterPlanting: dap,
                primary: {
                    label: top.label,
                    displayName: info.displayName,
                    alias: info.alias,
                    confidence: top.confidence,
                    summary: info.summary,
                },
                alternatives: displayed.slice(1).map((p) => ({
                    label: p.label,
                    displayName: (0, label_info_1.labelInfo)(p.label).displayName,
                    confidence: p.confidence,
                })),
                canDiscuss: true,
                suggestedPrompts: SUGGESTED_PROMPTS,
                disclaimer: SCAN_DISCLAIMER,
            },
        };
    }
    async getScan(userId, scanId) {
        const scan = await this.prisma.scan.findFirst({
            where: { id: scanId, userId },
            include: { plant: true, discussion: true },
        });
        if (!scan)
            throw new common_1.NotFoundException({ msg: 'Pindai tidak ditemukan.' });
        const predictions = scan.predictions;
        const dap = (0, plant_phase_util_1.daysAfterPlanting)(scan.plant.plantedAt, scan.capturedAt);
        return {
            msg: 'Hasil pindai',
            data: {
                scanId: scan.id,
                plantId: scan.plantId,
                plantNickname: scan.plant.nickname,
                imageUrl: scan.imageUrl,
                daysAfterPlanting: dap,
                status: scan.status,
                primary: predictions[0]
                    ? { label: predictions[0].label, confidence: predictions[0].confidence }
                    : null,
                alternatives: predictions.slice(1),
                hasDiscussion: !!scan.discussion,
                discussionId: scan.discussion?.id ?? null,
                createdAt: scan.createdAt,
            },
        };
    }
    async getTimeline(userId, plantId, limit, cursor) {
        const plant = await this.plants.findOneOrThrow(userId, plantId);
        const take = (0, pagination_1.clampLimit)(limit);
        const rows = await this.prisma.scan.findMany({
            where: { plantId, ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}) },
            orderBy: { createdAt: 'desc' },
            take: take + 1,
        });
        const page = (0, pagination_1.toCursorPage)(rows, take, 'createdAt');
        const items = this.withRepeatedFlags(page.items, plant.plantedAt);
        return { msg: 'Linimasa', data: { plantId, items, nextCursor: page.nextCursor } };
    }
    async flagScan(userId, scanId, dto) {
        const scan = await this.prisma.scan.findFirst({ where: { id: scanId, userId } });
        if (!scan)
            throw new common_1.NotFoundException({ msg: 'Pindai tidak ditemukan.' });
        const existing = await this.prisma.scanFlag.findUnique({ where: { scanId } });
        if (existing) {
            throw new common_1.ForbiddenException({ msg: 'Kamu sudah menandai pindai ini.' });
        }
        const flag = await this.prisma.scanFlag.create({
            data: { scanId, userId, reason: dto.reason, userGuess: dto.userGuess, note: dto.note },
        });
        return {
            msg: 'Terima kasih. Laporan ini membantu kami memperbaiki model.',
            data: { flagId: flag.id },
        };
    }
    async deleteScan(userId, scanId) {
        const scan = await this.prisma.scan.findFirst({ where: { id: scanId, userId } });
        if (!scan)
            throw new common_1.NotFoundException({ msg: 'Pindai tidak ditemukan.' });
        await this.prisma.scan.delete({ where: { id: scanId } });
        return { msg: 'Pindai dihapus.' };
    }
    async assertUnderDailySaveLimit(userId) {
        const startOfDay = new Date();
        startOfDay.setUTCHours(0, 0, 0, 0);
        const countToday = await this.prisma.scan.count({
            where: { userId, createdAt: { gte: startOfDay } },
        });
        if (countToday >= DAILY_SCAN_SAVE_LIMIT) {
            throw new common_1.ForbiddenException({
                msg: `Batas ${DAILY_SCAN_SAVE_LIMIT} pindai per hari sudah tercapai. Coba lagi besok.`,
            });
        }
    }
    async awardFirstDailyScanXp(userId) {
        const startOfDay = new Date();
        startOfDay.setUTCHours(0, 0, 0, 0);
        const countToday = await this.prisma.scan.count({
            where: { userId, createdAt: { gte: startOfDay } },
        });
        if (countToday <= 1) {
            await this.gamification.awardXp(userId, 5, 'FIRST_DAILY_SCAN');
        }
    }
    withRepeatedFlags(items, plantedAt) {
        const counts = new Map();
        for (const item of items) {
            const label = item.predictions[0]?.label;
            if (label)
                counts.set(label, (counts.get(label) ?? 0) + 1);
        }
        return items.map((item) => {
            const predictions = item.predictions;
            const label = predictions[0]?.label;
            const info = label ? (0, label_info_1.labelInfo)(label) : undefined;
            return {
                scanId: item.id,
                imageUrl: item.imageUrl,
                daysAfterPlanting: (0, plant_phase_util_1.daysAfterPlanting)(plantedAt, item.capturedAt),
                label,
                displayName: info?.displayName,
                confidence: predictions[0]?.confidence,
                flag: label && (counts.get(label) ?? 0) >= 2 && label !== 'SEHAT' ? 'REPEATED' : null,
                createdAt: item.createdAt,
            };
        });
    }
};
exports.ScansService = ScansService;
exports.ScansService = ScansService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gamification_service_1.GamificationService,
        plants_service_1.PlantsService])
], ScansService);
//# sourceMappingURL=scans.service.js.map