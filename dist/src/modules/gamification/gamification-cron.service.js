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
var GamificationCronService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GamificationCronService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("../../prisma/prisma.service");
const wib_date_util_1 = require("./wib-date.util");
let GamificationCronService = GamificationCronService_1 = class GamificationCronService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(GamificationCronService_1.name);
    }
    async handleDailyStreakSettlement() {
        const today = (0, wib_date_util_1.wibDateString)();
        const yesterday = (0, wib_date_util_1.addDaysToWibDateString)(today, -1);
        const dayBefore = (0, wib_date_util_1.addDaysToWibDateString)(today, -2);
        const missedYesterday = await this.prisma.gamificationProfile.findMany({
            where: {
                streakDays: { gt: 0 },
                lastActivityDate: { lt: new Date(`${yesterday}T00:00:00Z`) },
            },
        });
        let frozen = 0;
        let reset = 0;
        for (const profile of missedYesterday) {
            const lastActivity = profile.lastActivityDate
                ? (0, wib_date_util_1.wibDateString)(profile.lastActivityDate)
                : null;
            const missedExactlyOneDay = lastActivity === dayBefore;
            if (missedExactlyOneDay && profile.streakFreezeCount > 0) {
                await this.prisma.gamificationProfile.update({
                    where: { userId: profile.userId },
                    data: {
                        streakFreezeCount: { decrement: 1 },
                        lastActivityDate: new Date(`${yesterday}T00:00:00Z`),
                    },
                });
                frozen += 1;
            }
            else {
                await this.prisma.gamificationProfile.update({
                    where: { userId: profile.userId },
                    data: { streakDays: 0 },
                });
                reset += 1;
            }
        }
        this.logger.log(`Streak settlement: ${frozen} saved by freeze, ${reset} reset.`);
    }
};
exports.GamificationCronService = GamificationCronService;
__decorate([
    (0, schedule_1.Cron)('5 17 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], GamificationCronService.prototype, "handleDailyStreakSettlement", null);
exports.GamificationCronService = GamificationCronService = GamificationCronService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GamificationCronService);
//# sourceMappingURL=gamification-cron.service.js.map