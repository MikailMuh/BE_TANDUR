import { PrismaService } from '../../prisma/prisma.service';
export declare class AdminMetricsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getPlatformMetrics(from?: string, to?: string): Promise<{
        msg: string;
        data: {
            users: {
                total: number;
                newThisPeriod: number;
                dau: number;
                mau: number;
            };
            learning: {
                lessonsCompleted: number;
                levelsCompleted: number;
                avgStreakDays: number;
                levelCompletionRate: number;
            };
            scan: {
                totalScans: number;
                activePlants: number;
                scansPerActiveUser: number;
                discussionRate: number;
            };
            community: {
                questions: number;
                replies: number;
                answeredWithin24h: number;
                bestAnswerRate: number;
            };
        };
    }>;
}
