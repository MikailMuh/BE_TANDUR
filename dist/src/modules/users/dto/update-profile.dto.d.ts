import { Commodity } from '@prisma/client';
export declare class UpdateProfileDto {
    fullName?: string;
    district?: string;
    province?: string;
    commodities?: Commodity[];
}
