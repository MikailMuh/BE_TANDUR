import { PrismaService } from '../../prisma/prisma.service';
import { XpReason } from '@prisma/client';
export declare const NO_LIVES_MESSAGE_PREFIX = "Nyawa kamu habis. Pulih lagi dalam";
export interface AwardXpResult {
    totalXp: number;
    level: number;
    xpToNextLevel: number;
    streakDays: number;
    streakExtended: boolean;
}
export interface SpendLifeResult {
    livesRemaining: number;
    nextLifeAt: Date | null;
}
export declare class GamificationService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getOrCreateProfile(userId: string): Promise<{
        userId: string;
        totalXp: number;
        level: number;
        lives: number;
        maxLives: number;
        nextLifeAt: Date | null;
        streakDays: number;
        streakFreezeCount: number;
        lastActivityDate: Date | null;
        updatedAt: Date;
    }>;
    awardXp(userId: string, amount: number, reason: XpReason, referenceType?: string, referenceId?: string): Promise<AwardXpResult>;
    spendLife(userId: string): Promise<SpendLifeResult>;
    getStats(userId: string): Promise<{
        msg: string;
        data: {
            totalXp: number;
            level: number;
            xpToNextLevel: number;
            lives: number;
            maxLives: number;
            nextLifeAt: Date | null;
            streakDays: number;
            streakFreezeCount: number;
            lastActivityDate: Date | null;
            badgeCount: number;
            completedLevels: number;
        };
    }>;
    getXpHistory(userId: string, limit: number, cursor?: string): Promise<{
        msg: string;
        data: {
            items: {
                id: string;
                amount: number;
                reason: import(".prisma/client").$Enums.XpReason;
                referenceType: string | null;
                referenceId: string | null;
                createdAt: Date;
            }[];
            nextCursor: string | null;
        };
    }>;
    getBadges(userId: string): Promise<{
        msg: string;
        data: {
            badgeId: string;
            code: string;
            name: string;
            description: string;
            iconUrl: string;
            earnedAt: Date | null;
            progress: number;
            target: number | null;
        }[];
    }>;
    buyStreakFreeze(userId: string): Promise<{
        msg: string;
        data: {
            streakFreezeCount: number;
            xpSpent: number;
            totalXp: number;
        };
    }>;
    getLivesAvailable(userId: string): Promise<number>;
    awardBadgeIfMissing(userId: string, badgeCode: string): Promise<{
        name: string;
        id: string;
        code: string;
        description: string;
        iconUrl: string;
        target: number | null;
    } | null>;
    private isDuplicateXpAward;
    private levelFromXp;
    private settleRegeneration;
}
