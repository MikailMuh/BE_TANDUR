import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { GamificationService } from './gamification.service';
export declare class GamificationController {
    private readonly gamification;
    constructor(gamification: GamificationService);
    getStats(user: AuthenticatedUser): Promise<{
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
    getXpHistory(user: AuthenticatedUser, limit?: string, cursor?: string): Promise<{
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
    getBadges(user: AuthenticatedUser): Promise<{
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
    buyStreakFreeze(user: AuthenticatedUser): Promise<{
        msg: string;
        data: {
            streakFreezeCount: number;
            xpSpent: number;
            totalXp: number;
        };
    }>;
}
