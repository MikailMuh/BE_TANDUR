import { Commodity, UnitType } from '@prisma/client';
export declare class CreatePlantDto {
    commodity: Commodity;
    nickname: string;
    unitCount: number;
    unitType: UnitType;
    plantedAt: string;
    variety?: string;
}
