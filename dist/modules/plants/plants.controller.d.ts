import { PlantStatus } from '@prisma/client';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { PlantsService } from './plants.service';
import { CreatePlantDto } from './dto/create-plant.dto';
import { UpdatePlantDto } from './dto/update-plant.dto';
import { EndPlantDto } from './dto/end-plant.dto';
export declare class PlantsController {
    private readonly plants;
    constructor(plants: PlantsService);
    create(user: AuthenticatedUser, dto: CreatePlantDto): Promise<{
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
    findMine(user: AuthenticatedUser, status?: PlantStatus): Promise<{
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
    getDetail(user: AuthenticatedUser, id: string): Promise<{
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
    update(user: AuthenticatedUser, id: string, dto: UpdatePlantDto): Promise<{
        msg: string;
        data: {
            plantId: string;
            nickname: string;
        };
    }>;
    end(user: AuthenticatedUser, id: string, dto: EndPlantDto): Promise<{
        msg: string;
        data: {
            plantId: string;
            status: import(".prisma/client").$Enums.PlantStatus;
            totalDays: number;
            scanCount: number;
            xpEarned: number;
        };
    }>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
    }>;
}
