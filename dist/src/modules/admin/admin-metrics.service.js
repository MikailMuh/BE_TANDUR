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
exports.AdminMetricsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminMetricsService = class AdminMetricsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPlatformMetrics(from, to) {
        const range = {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(to) } : {}),
        };
        const hasRange = !!(from || to);
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const [totalUsers, newUsers, dau, mau, lessonsCompleted, levelsCompleted, avgStreak, totalLevels, totalScans, activePlants, discussions, questions, replies, bestAnswerCount,] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({
                where: hasRange ? { createdAt: range } : { createdAt: { gte: monthAgo } },
            }),
            this.prisma.gamificationProfile.count({ where: { lastActivityDate: { gte: dayAgo } } }),
            this.prisma.gamificationProfile.count({ where: { lastActivityDate: { gte: monthAgo } } }),
            this.prisma.lessonProgress.count({
                where: { status: 'COMPLETED', ...(hasRange ? { completedAt: range } : {}) },
            }),
            this.prisma.userLevelProgress.count({ where: { status: { in: ['COMPLETED', 'PERFECT'] } } }),
            this.prisma.gamificationProfile.aggregate({ _avg: { streakDays: true } }),
            this.prisma.level.count(),
            this.prisma.scan.count({ where: hasRange ? { createdAt: range } : {} }),
            this.prisma.plant.count({ where: { status: 'ACTIVE' } }),
            this.prisma.discussion.count(),
            this.prisma.question.count({ where: { deletedAt: null } }),
            this.prisma.reply.count({ where: { deletedAt: null } }),
            this.prisma.question.count({ where: { deletedAt: null, hasBestAnswer: true } }),
        ]);
        const usersWithActivePlants = await this.prisma.plant.groupBy({
            by: ['userId'],
            where: { status: 'ACTIVE' },
        });
        return {
            msg: 'Metrik platform',
            data: {
                users: { total: totalUsers, newThisPeriod: newUsers, dau, mau },
                learning: {
                    lessonsCompleted,
                    levelsCompleted,
                    avgStreakDays: Math.round((avgStreak._avg.streakDays ?? 0) * 10) / 10,
                    levelCompletionRate: totalLevels
                        ? Math.round((levelsCompleted / totalLevels) * 100) / 100
                        : 0,
                },
                scan: {
                    totalScans,
                    activePlants,
                    scansPerActiveUser: usersWithActivePlants.length
                        ? Math.round((totalScans / usersWithActivePlants.length) * 10) / 10
                        : 0,
                    discussionRate: totalScans ? Math.round((discussions / totalScans) * 100) / 100 : 0,
                },
                community: {
                    questions,
                    replies,
                    answeredWithin24h: questions ? Math.round((bestAnswerCount / questions) * 100) / 100 : 0,
                    bestAnswerRate: questions ? Math.round((bestAnswerCount / questions) * 100) / 100 : 0,
                },
            },
        };
    }
};
exports.AdminMetricsService = AdminMetricsService;
exports.AdminMetricsService = AdminMetricsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminMetricsService);
//# sourceMappingURL=admin-metrics.service.js.map