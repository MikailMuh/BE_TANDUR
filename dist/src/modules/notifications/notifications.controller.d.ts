import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { NotificationsService } from './notifications.service';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
export declare class NotificationsController {
    private readonly notifications;
    constructor(notifications: NotificationsService);
    list(user: AuthenticatedUser, unreadOnly?: string, limit?: string, cursor?: string): Promise<{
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
    markRead(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
        data: {
            unreadCount: number;
        };
    }>;
    markAllRead(user: AuthenticatedUser): Promise<{
        msg: string;
        data: {
            unreadCount: number;
        };
    }>;
    updatePreferences(user: AuthenticatedUser, dto: UpdatePreferencesDto): Promise<{
        msg: string;
    }>;
}
