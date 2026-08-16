import { Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage/storage.service';
import { SignedUrlDto } from './dto/signed-url.dto';
import { ClassifyDto } from './dto/classify.dto';
export declare class VisionService {
    private readonly prisma;
    private readonly storage;
    constructor(prisma: PrismaService, storage: StorageService);
    getModelManifest(commodity: Commodity): Promise<{
        msg: string;
        data: {
            commodity: import(".prisma/client").$Enums.Commodity;
            version: string;
            fileUrl: string;
            sha256: string;
            bytes: number;
            inputSize: number;
            inputDtype: string;
            quantization: string;
            labels: string[];
            confidenceThreshold: number;
            healthyConfidenceThreshold: number;
            releasedAt: Date;
        };
    }>;
    createSignedUploadUrl(userId: string, dto: SignedUrlDto): Promise<{
        msg: string;
        data: {
            uploadUrl: string;
            fileUrl: string;
            expiresIn: number;
        };
    }>;
    classifyFallback(userId: string, dto: ClassifyDto): Promise<{
        msg: string;
        data: {
            jobId: string;
            estimatedSeconds: number;
        };
    }>;
    private startOfTodayUtc;
}
