import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { PlantsService } from '../plants/plants.service';
import { SaveScanDto } from './dto/save-scan.dto';
import { FlagScanDto } from './dto/flag-scan.dto';
export declare class ScansService {
    private readonly prisma;
    private readonly gamification;
    private readonly plants;
    constructor(prisma: PrismaService, gamification: GamificationService, plants: PlantsService);
    saveScan(userId: string, dto: SaveScanDto): Promise<{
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
    getScan(userId: string, scanId: string): Promise<{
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
    getTimeline(userId: string, plantId: string, limit?: string, cursor?: string): Promise<{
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
    flagScan(userId: string, scanId: string, dto: FlagScanDto): Promise<{
        msg: string;
        data: {
            flagId: string;
        };
    }>;
    deleteScan(userId: string, scanId: string): Promise<{
        msg: string;
    }>;
    private assertUnderDailySaveLimit;
    private awardFirstDailyScanXp;
    private withRepeatedFlags;
}
