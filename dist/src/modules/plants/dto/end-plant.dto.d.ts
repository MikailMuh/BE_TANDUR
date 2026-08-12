import { PlantStatus } from '@prisma/client';
export declare class EndPlantDto {
    status: PlantStatus;
    note?: string;
    endedAt: string;
}
