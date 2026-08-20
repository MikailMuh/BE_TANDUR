import { Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PublishModelDto } from './dto/publish-model.dto';
export declare class AdminVisionService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getMetrics(commodity: Commodity, from?: string, to?: string): Promise<{
        msg: string;
        data: {
            commodity: import(".prisma/client").$Enums.Commodity;
            modelVersion: string | null;
            totalScans: number;
            lowConfidenceRate: number;
            flagRate: number;
            flaggedWrongCount: number;
            labelDistribution: {
                label: string;
                count: number;
            }[];
            avgInferenceMs: number;
        };
    }>;
    publishModel(dto: PublishModelDto): Promise<{
        msg: string;
        data: {
            version: string;
            rolloutPercent: number;
        };
    }>;
}
