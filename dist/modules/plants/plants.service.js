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
exports.PlantsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const gamification_service_1 = require("../gamification/gamification.service");
const plant_phase_util_1 = require("./plant-phase.util");
const REPEATED_DIAGNOSIS_WINDOW_DAYS = 14;
let PlantsService = class PlantsService {
    constructor(prisma, gamification) {
        this.prisma = prisma;
        this.gamification = gamification;
    }
    async create(userId, dto) {
        const plantedAt = new Date(dto.plantedAt);
        if (plantedAt > new Date()) {
            throw new common_1.BadRequestException({
                msg: { plantedAt: ['Tanggal tanam tidak boleh di masa depan.'] },
            });
        }
        const plant = await this.prisma.plant.create({
            data: {
                userId,
                commodity: dto.commodity,
                nickname: dto.nickname,
                unitCount: dto.unitCount,
                unitType: dto.unitType,
                plantedAt,
                variety: dto.variety,
            },
        });
        const dap = (0, plant_phase_util_1.daysAfterPlanting)(plant.plantedAt);
        return {
            msg: 'Tanaman didaftarkan',
            data: {
                plantId: plant.id,
                nickname: plant.nickname,
                commodity: plant.commodity,
                daysAfterPlanting: dap,
                phase: (0, plant_phase_util_1.phaseForDaysAfterPlanting)(plant.commodity, dap),
                status: plant.status,
            },
        };
    }
    async findMine(userId, status) {
        const plants = await this.prisma.plant.findMany({
            where: { userId, ...(status ? { status } : {}) },
            orderBy: { createdAt: 'desc' },
            include: { scans: { orderBy: { createdAt: 'desc' }, take: 1 } },
        });
        const data = await Promise.all(plants.map(async (p) => {
            const dap = (0, plant_phase_util_1.daysAfterPlanting)(p.plantedAt);
            const scanCount = await this.prisma.scan.count({ where: { plantId: p.id } });
            const lastScan = p.scans[0];
            const primary = lastScan?.predictions;
            return {
                plantId: p.id,
                nickname: p.nickname,
                commodity: p.commodity,
                daysAfterPlanting: dap,
                phase: (0, plant_phase_util_1.phaseForDaysAfterPlanting)(p.commodity, dap),
                unitCount: p.unitCount,
                unitType: p.unitType,
                lastScanAt: lastScan?.createdAt ?? null,
                lastDiagnosis: primary?.[0]?.label ?? null,
                scanCount,
                status: p.status,
            };
        }));
        return { msg: 'Tanaman saya', data };
    }
    async findOneOrThrow(userId, plantId) {
        const plant = await this.prisma.plant.findFirst({ where: { id: plantId, userId } });
        if (!plant)
            throw new common_1.NotFoundException({ msg: 'Tanaman tidak ditemukan.' });
        return plant;
    }
    async getDetail(userId, plantId) {
        const plant = await this.findOneOrThrow(userId, plantId);
        const dap = (0, plant_phase_util_1.daysAfterPlanting)(plant.plantedAt);
        const patterns = await this.detectPatterns(plantId);
        return {
            msg: 'Tanaman ditemukan',
            data: {
                plantId: plant.id,
                nickname: plant.nickname,
                commodity: plant.commodity,
                variety: plant.variety,
                plantedAt: plant.plantedAt,
                daysAfterPlanting: dap,
                phase: (0, plant_phase_util_1.phaseForDaysAfterPlanting)(plant.commodity, dap),
                unitCount: plant.unitCount,
                unitType: plant.unitType,
                status: plant.status,
                patterns,
            },
        };
    }
    async update(userId, plantId, dto) {
        await this.findOneOrThrow(userId, plantId);
        const plant = await this.prisma.plant.update({ where: { id: plantId }, data: dto });
        return { msg: 'Tanaman diperbarui', data: { plantId: plant.id, nickname: plant.nickname } };
    }
    async end(userId, plantId, dto) {
        const plant = await this.findOneOrThrow(userId, plantId);
        if (plant.status !== 'ACTIVE') {
            throw new common_1.ForbiddenException({ msg: 'Tanaman sudah ditutup sebelumnya.' });
        }
        const endedAt = new Date(dto.endedAt);
        const totalDays = (0, plant_phase_util_1.daysAfterPlanting)(plant.plantedAt, endedAt);
        const scanCount = await this.prisma.scan.count({ where: { plantId } });
        await this.prisma.plant.update({
            where: { id: plantId },
            data: { status: dto.status, endedAt, endNote: dto.note },
        });
        let xpEarned = 0;
        if (dto.status === 'HARVESTED') {
            const xp = await this.gamification.awardXp(userId, 500, 'PLANT_HARVESTED', 'PLANT', plantId);
            xpEarned = 500;
            void xp;
        }
        return {
            msg: 'Tanaman ditutup',
            data: { plantId, status: dto.status, totalDays, scanCount, xpEarned },
        };
    }
    async remove(userId, plantId) {
        await this.findOneOrThrow(userId, plantId);
        await this.prisma.plant.delete({ where: { id: plantId } });
        return { msg: 'Tanaman dan seluruh riwayat pindainya dihapus.' };
    }
    async detectPatterns(plantId) {
        const since = new Date(Date.now() - REPEATED_DIAGNOSIS_WINDOW_DAYS * 24 * 60 * 60 * 1000);
        const scans = await this.prisma.scan.findMany({
            where: { plantId, status: 'DONE', createdAt: { gte: since } },
            orderBy: { createdAt: 'desc' },
        });
        const countByLabel = new Map();
        for (const scan of scans) {
            const predictions = scan.predictions;
            const label = predictions[0]?.label;
            if (!label || label === 'SEHAT')
                continue;
            countByLabel.set(label, (countByLabel.get(label) ?? 0) + 1);
        }
        return [...countByLabel.entries()]
            .filter(([, count]) => count >= 2)
            .map(([label, occurrences]) => ({
            type: 'REPEATED_DIAGNOSIS',
            label,
            occurrences,
            withinDays: REPEATED_DIAGNOSIS_WINDOW_DAYS,
            note: `Muncul ${occurrences} kali dalam ${REPEATED_DIAGNOSIS_WINDOW_DAYS} hari terakhir`,
        }));
    }
};
exports.PlantsService = PlantsService;
exports.PlantsService = PlantsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gamification_service_1.GamificationService])
], PlantsService);
//# sourceMappingURL=plants.service.js.map