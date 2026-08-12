import { Commodity } from '@prisma/client';
export declare function phaseForDaysAfterPlanting(commodity: Commodity, daysAfterPlanting: number): string;
export declare function daysAfterPlanting(plantedAt: Date, at?: Date): number;
