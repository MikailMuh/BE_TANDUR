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
exports.GamificationService = exports.NO_LIVES_MESSAGE_PREFIX = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const wib_date_util_1 = require("./wib-date.util");
const XP_PER_LEVEL = 250;
const LIFE_REGEN_MS = 4 * 60 * 60 * 1000;
const STREAK_FREEZE_COST_XP = 200;
const STREAK_FREEZE_MAX_STOCK = 2;
exports.NO_LIVES_MESSAGE_PREFIX = 'Nyawa kamu habis. Pulih lagi dalam';
let GamificationService = class GamificationService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getOrCreateProfile(userId) {
        return this.prisma.gamificationProfile.upsert({
            where: { userId },
            update: {},
            create: { userId },
        });
    }
    async awardXp(userId, amount, reason, referenceType, referenceId) {
        const profile = await this.getOrCreateProfile(userId);
        const today = (0, wib_date_util_1.wibDateString)();
        const lastActivity = profile.lastActivityDate ? (0, wib_date_util_1.wibDateString)(profile.lastActivityDate) : null;
        let streakDays = profile.streakDays;
        let streakExtended = false;
        if (lastActivity !== today) {
            const yesterday = (0, wib_date_util_1.addDaysToWibDateString)(today, -1);
            streakDays = lastActivity === yesterday || lastActivity === null ? streakDays + 1 : 1;
            streakExtended = true;
        }
        const totalXp = profile.totalXp + amount;
        try {
            await this.prisma.$transaction([
                this.prisma.gamificationProfile.update({
                    where: { userId },
                    data: {
                        totalXp,
                        level: this.levelFromXp(totalXp),
                        streakDays,
                        lastActivityDate: new Date(`${today}T00:00:00Z`),
                    },
                }),
                this.prisma.xpTransaction.create({
                    data: { userId, amount, reason, referenceType, referenceId },
                }),
            ]);
        }
        catch (err) {
            if (!this.isDuplicateXpAward(err))
                throw err;
            const current = await this.getOrCreateProfile(userId);
            return {
                totalXp: current.totalXp,
                level: this.levelFromXp(current.totalXp),
                xpToNextLevel: XP_PER_LEVEL - (current.totalXp % XP_PER_LEVEL),
                streakDays: current.streakDays,
                streakExtended: false,
            };
        }
        return {
            totalXp,
            level: this.levelFromXp(totalXp),
            xpToNextLevel: XP_PER_LEVEL - (totalXp % XP_PER_LEVEL),
            streakDays,
            streakExtended,
        };
    }
    async spendLife(userId) {
        let profile = await this.getOrCreateProfile(userId);
        profile = await this.settleRegeneration(profile);
        if (profile.lives <= 0) {
            return { livesRemaining: 0, nextLifeAt: profile.nextLifeAt };
        }
        const lives = profile.lives - 1;
        const nextLifeAt = lives < profile.maxLives
            ? (profile.nextLifeAt ?? new Date(Date.now() + LIFE_REGEN_MS))
            : null;
        await this.prisma.gamificationProfile.update({
            where: { userId },
            data: { lives, nextLifeAt },
        });
        return { livesRemaining: lives, nextLifeAt };
    }
    async getStats(userId) {
        const profile = await this.getOrCreateProfile(userId);
        const [badgeCount, completedLevels] = await Promise.all([
            this.prisma.userBadge.count({ where: { userId, earnedAt: { not: null } } }),
            this.prisma.userLevelProgress.count({
                where: { userId, status: { in: ['COMPLETED', 'PERFECT'] } },
            }),
        ]);
        return {
            msg: 'Statistik',
            data: {
                totalXp: profile.totalXp,
                level: profile.level,
                xpToNextLevel: XP_PER_LEVEL - (profile.totalXp % XP_PER_LEVEL),
                lives: profile.lives,
                maxLives: profile.maxLives,
                nextLifeAt: profile.nextLifeAt,
                streakDays: profile.streakDays,
                streakFreezeCount: profile.streakFreezeCount,
                lastActivityDate: profile.lastActivityDate,
                badgeCount,
                completedLevels,
            },
        };
    }
    async getXpHistory(userId, limit, cursor) {
        const rows = await this.prisma.xpTransaction.findMany({
            where: { userId, ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}) },
            orderBy: { createdAt: 'desc' },
            take: limit + 1,
        });
        const hasMore = rows.length > limit;
        const items = hasMore ? rows.slice(0, limit) : rows;
        return {
            msg: 'Riwayat XP',
            data: {
                items: items.map((r) => ({
                    id: r.id,
                    amount: r.amount,
                    reason: r.reason,
                    referenceType: r.referenceType,
                    referenceId: r.referenceId,
                    createdAt: r.createdAt,
                })),
                nextCursor: hasMore ? items[items.length - 1].createdAt.toISOString() : null,
            },
        };
    }
    async getBadges(userId) {
        const badges = await this.prisma.badge.findMany({ orderBy: { code: 'asc' } });
        const userBadges = await this.prisma.userBadge.findMany({ where: { userId } });
        const byBadge = new Map(userBadges.map((ub) => [ub.badgeId, ub]));
        return {
            msg: 'Lencana',
            data: badges.map((b) => {
                const ub = byBadge.get(b.id);
                return {
                    badgeId: b.id,
                    code: b.code,
                    name: b.name,
                    description: b.description,
                    iconUrl: b.iconUrl,
                    earnedAt: ub?.earnedAt ?? null,
                    progress: ub?.progress ?? 0,
                    target: b.target,
                };
            }),
        };
    }
    async buyStreakFreeze(userId) {
        const profile = await this.getOrCreateProfile(userId);
        if (profile.streakFreezeCount >= STREAK_FREEZE_MAX_STOCK) {
            throw new common_1.BadRequestException({
                msg: 'Pelindung Runtutan sudah maksimal, tidak bisa beli lagi.',
            });
        }
        if (profile.totalXp < STREAK_FREEZE_COST_XP) {
            throw new common_1.BadRequestException({
                msg: `XP tidak cukup. Butuh ${STREAK_FREEZE_COST_XP} XP, kamu punya ${profile.totalXp} XP.`,
            });
        }
        const updated = await this.prisma.gamificationProfile.update({
            where: { userId },
            data: { totalXp: { decrement: STREAK_FREEZE_COST_XP }, streakFreezeCount: { increment: 1 } },
        });
        return {
            msg: 'Pelindung Runtutan dibeli',
            data: {
                streakFreezeCount: updated.streakFreezeCount,
                xpSpent: STREAK_FREEZE_COST_XP,
                totalXp: updated.totalXp,
            },
        };
    }
    async getLivesAvailable(userId) {
        const profile = await this.settleRegeneration(await this.getOrCreateProfile(userId));
        return profile.lives;
    }
    async awardBadgeIfMissing(userId, badgeCode) {
        const badge = await this.prisma.badge.findUnique({ where: { code: badgeCode } });
        if (!badge)
            return null;
        const existing = await this.prisma.userBadge.findUnique({
            where: { userId_badgeId: { userId, badgeId: badge.id } },
        });
        if (existing?.earnedAt)
            return badge;
        await this.prisma.userBadge.upsert({
            where: { userId_badgeId: { userId, badgeId: badge.id } },
            update: { earnedAt: new Date() },
            create: { userId, badgeId: badge.id, earnedAt: new Date() },
        });
        return badge;
    }
    isDuplicateXpAward(err) {
        if (typeof err !== 'object' || err === null)
            return false;
        const e = err;
        if (e.code !== 'P2002')
            return false;
        const target = e.meta?.target;
        const fields = Array.isArray(target) ? target.map(String) : [String(target ?? '')];
        return fields.some((f) => f.includes('referenceId'));
    }
    levelFromXp(totalXp) {
        return Math.floor(totalXp / XP_PER_LEVEL) + 1;
    }
    async settleRegeneration(profile) {
        if (!profile.nextLifeAt || profile.lives >= profile.maxLives)
            return profile;
        let lives = profile.lives;
        let nextLifeAt = profile.nextLifeAt;
        const now = Date.now();
        while (nextLifeAt && nextLifeAt.getTime() <= now && lives < profile.maxLives) {
            lives += 1;
            nextLifeAt = lives < profile.maxLives ? new Date(nextLifeAt.getTime() + LIFE_REGEN_MS) : null;
        }
        if (lives !== profile.lives) {
            await this.prisma.gamificationProfile.update({
                where: { userId: profile.userId },
                data: { lives, nextLifeAt },
            });
        }
        return { ...profile, lives, nextLifeAt };
    }
};
exports.GamificationService = GamificationService;
exports.GamificationService = GamificationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GamificationService);
//# sourceMappingURL=gamification.service.js.map