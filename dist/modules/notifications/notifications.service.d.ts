import { PrismaService } from '../../prisma/prisma.service';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
export declare class NotificationsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(userId: string, unreadOnly?: boolean, limit?: string, cursor?: string): Promise<{
        msg: string;
        data: {
            unreadCount: number;
            items: {
                notificationId: string;
                type: import(".prisma/client").$Enums.NotificationType;
                title: string;
                body: string;
                payload: import("@prisma/client/runtime/library").JsonValue;
                readAt: Date | null;
                createdAt: Date;
            }[];
            nextCursor: string | null;
        };
    }>;
    markRead(userId: string, id: string): Promise<{
        msg: string;
        data: {
            unreadCount: number;
        };
    }>;
    markAllRead(userId: string): Promise<{
        msg: string;
        data: {
            unreadCount: number;
        };
    }>;
    getOrCreatePreferences(userId: string): Promise<{
        updatedAt: Date;
        scanReminder: boolean;
        scanReminderDays: number;
        replyReceived: boolean;
        bestAnswerMarked: boolean;
        streakWarning: boolean;
        streakWarningHour: number;
        userId: string;
    }>;
    updatePreferences(userId: string, dto: UpdatePreferencesDto): Promise<{
        msg: string;
    }>;
}
