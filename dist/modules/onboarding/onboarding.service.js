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
exports.OnboardingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let OnboardingService = class OnboardingService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getContent() {
        const [slides, commodities] = await Promise.all([
            this.prisma.onboardingSlide.findMany({ orderBy: { order: 'asc' } }),
            this.prisma.commodityInfo.findMany(),
        ]);
        return { msg: 'Konten perkenalan', data: { slides, commodities } };
    }
    async complete(userId, dto) {
        await this.prisma.user.update({
            where: { id: userId },
            data: {
                commodities: dto.commodities,
                hasFarmed: dto.hasFarmed,
                district: dto.district,
                province: dto.province,
                onboardedAt: new Date(),
            },
        });
        const suggestedLevel = await this.prisma.level.findFirst({
            where: { commodity: dto.commodities[0] },
            orderBy: { order: 'asc' },
        });
        const startRoute = dto.hasFarmed ? '/periksa/tanaman' : '/kelas';
        return {
            msg: 'Preferensi tersimpan',
            data: { startRoute, suggestedLevelId: suggestedLevel?.id ?? null },
        };
    }
};
exports.OnboardingService = OnboardingService;
exports.OnboardingService = OnboardingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OnboardingService);
//# sourceMappingURL=onboarding.service.js.map