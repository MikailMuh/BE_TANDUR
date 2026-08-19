import { Response } from 'express';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { DiscussionsService } from './discussions.service';
import { StartDiscussionDto } from './dto/start-discussion.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { RateMessageDto } from './dto/rate-message.dto';
export declare class DiscussionsController {
    private readonly discussions;
    constructor(discussions: DiscussionsService);
    start(user: AuthenticatedUser, dto: StartDiscussionDto): Promise<{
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
    quota(user: AuthenticatedUser): Promise<{
        msg: string;
        data: {
            dailyLimit: number;
            usedToday: number;
            remaining: number;
            resetAt: Date;
        };
    }>;
    getOne(user: AuthenticatedUser, id: string): Promise<{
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
    sendMessage(user: AuthenticatedUser, id: string, dto: SendMessageDto, res: Response): Promise<void>;
    rate(user: AuthenticatedUser, id: string, dto: RateMessageDto): Promise<{
        msg: string;
    }>;
}
