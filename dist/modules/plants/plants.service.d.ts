import { PlantStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { CreatePlantDto } from './dto/create-plant.dto';
import { UpdatePlantDto } from './dto/update-plant.dto';
import { EndPlantDto } from './dto/end-plant.dto';
export declare class PlantsService {
    private readonly prisma;
    private readonly gamification;
    constructor(prisma: PrismaService, gamification: GamificationService);
    create(userId: string, dto: CreatePlantDto): Promise<{
        msg: string;
        data: {
            plantId: string;
            nickname: string;
            commodity: import(".prisma/client").$Enums.Commodity;
            daysAfterPlanting: number;
            phase: string;
            status: import(".prisma/client").$Enums.PlantStatus;
        };
    }>;
    findMine(userId: string, status?: PlantStatus): Promise<{
        msg: string;
        data: {
            plantId: string;
            nickname: string;
            commodity: import(".prisma/client").$Enums.Commodity;
            daysAfterPlanting: number;
            phase: string;
            unitCount: number;
            unitType: import(".prisma/client").$Enums.UnitType;
            lastScanAt: Date;
            lastDiagnosis: string | null;
            scanCount: number;
            status: import(".prisma/client").$Enums.PlantStatus;
        }[];
    }>;
    findOneOrThrow(userId: string, plantId: string): Promise<{
        userId: string;
        updatedAt: Date;
        id: string;
        createdAt: Date;
        commodity: import(".prisma/client").$Enums.Commodity;
        status: import(".prisma/client").$Enums.PlantStatus;
        nickname: string;
        unitCount: number;
        unitType: import(".prisma/client").$Enums.UnitType;
        variety: string | null;
        plantedAt: Date;
        endedAt: Date | null;
        endNote: string | null;
    }>;
    getDetail(userId: string, plantId: string): Promise<{
        msg: string;
        data: {
            plantId: string;
            nickname: string;
            commodity: import(".prisma/client").$Enums.Commodity;
            variety: string | null;
            plantedAt: Date;
            daysAfterPlanting: number;
            phase: string;
            unitCount: number;
            unitType: import(".prisma/client").$Enums.UnitType;
            status: import(".prisma/client").$Enums.PlantStatus;
            patterns: {
                type: string;
                label: string;
                occurrences: number;
                withinDays: number;
                note: string;
            }[];
        };
    }>;
    update(userId: string, plantId: string, dto: UpdatePlantDto): Promise<{
        msg: string;
        data: {
            plantId: string;
            nickname: string;
        };
    }>;
    end(userId: string, plantId: string, dto: EndPlantDto): Promise<{
        msg: string;
        data: {
            plantId: string;
            status: import(".prisma/client").$Enums.PlantStatus;
            totalDays: number;
            scanCount: number;
            xpEarned: number;
        };
    }>;
    remove(userId: string, plantId: string): Promise<{
        msg: string;
    }>;
    private detectPatterns;
}
