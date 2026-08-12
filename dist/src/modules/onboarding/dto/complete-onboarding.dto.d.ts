import { Commodity } from '@prisma/client';
export declare class CompleteOnboardingDto {
    commodities: Commodity[];
    hasFarmed: boolean;
    district?: string;
    province?: string;
}
