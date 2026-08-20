import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { ScansService } from './scans.service';
import { SaveScanDto } from './dto/save-scan.dto';
import { FlagScanDto } from './dto/flag-scan.dto';
export declare class ScansController {
    private readonly scans;
    constructor(scans: ScansService);
    save(user: AuthenticatedUser, dto: SaveScanDto): Promise<{
        msg: string;
        data: {
            scanId: string;
            status: string;
            primary: null;
            guidance: {
                title: string;
                tips: string[];
            };
            canDiscuss: boolean;
            plantId?: undefined;
            daysAfterPlanting?: undefined;
            alternatives?: undefined;
            suggestedPrompts?: undefined;
            disclaimer?: undefined;
        };
    } | {
        msg: string;
        data: {
            scanId: string;
            status: string;
            plantId: string;
            daysAfterPlanting: number;
            primary: {
                label: string;
                displayName: string;
                alias: string | undefined;
                confidence: number;
                summary: string;
            };
            alternatives: {
                label: string;
                displayName: string;
                confidence: number;
            }[];
            canDiscuss: boolean;
            suggestedPrompts: string[];
            disclaimer: string;
            guidance?: undefined;
        };
    }>;
    getOne(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
        data: {
            scanId: string;
            plantId: string;
            plantNickname: string;
            imageUrl: string;
            daysAfterPlanting: number;
            status: import(".prisma/client").$Enums.ScanStatus;
            primary: {
                label: string;
                confidence: number;
            } | null;
            alternatives: {
                label: string;
                confidence: number;
            }[];
            hasDiscussion: boolean;
            discussionId: string | null;
            createdAt: Date;
        };
    }>;
    flag(user: AuthenticatedUser, id: string, dto: FlagScanDto): Promise<{
        msg: string;
        data: {
            flagId: string;
        };
    }>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
    }>;
    timeline(user: AuthenticatedUser, id: string, limit?: string, cursor?: string): Promise<{
        msg: string;
        data: {
            plantId: string;
            items: {
                scanId: string;
                imageUrl: string;
                daysAfterPlanting: number;
                label: string;
                displayName: string | undefined;
                confidence: number;
                flag: string | null;
                createdAt: Date;
            }[];
            nextCursor: string | null;
        };
    }>;
}
