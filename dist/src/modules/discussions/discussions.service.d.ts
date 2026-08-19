import { Response } from 'express';
import { PrismaService } from '../../prisma/prisma.service';
export declare class DiscussionsService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    start(userId: string, scanId: string): Promise<{
        msg: string;
        data: {
            discussionId: string;
            scanId: string;
            context: {
                commodity: import(".prisma/client").$Enums.Commodity;
                daysAfterPlanting: number;
                diagnosis: string;
                confidence: number;
            };
            suggestedPrompts: string[];
        };
    }>;
    getDiscussion(userId: string, id: string): Promise<{
        msg: string;
        data: {
            discussionId: string;
            scanId: string;
            messages: {
                messageId: string;
                role: import(".prisma/client").$Enums.MessageRole;
                content: string;
                citations: import("@prisma/client/runtime/library").JsonValue;
                grounded: boolean | null;
                helpful: boolean | null;
                createdAt: Date;
            }[];
        };
    }>;
    rateMessage(userId: string, messageId: string, helpful: boolean): Promise<{
        msg: string;
    }>;
    getQuota(userId: string): Promise<{
        msg: string;
        data: {
            dailyLimit: number;
            usedToday: number;
            remaining: number;
            resetAt: Date;
        };
    }>;
    private countUsedToday;
    streamMessage(res: Response, userId: string, discussionId: string, content: string): Promise<void>;
    private askAiService;
    private logFailure;
    private totalTokens;
    private writeSseEvent;
}
