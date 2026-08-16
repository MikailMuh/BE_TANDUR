import { Commodity } from '@prisma/client';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { VisionService } from './vision.service';
import { SignedUrlDto } from './dto/signed-url.dto';
import { ClassifyDto } from './dto/classify.dto';
export declare class VisionController {
    private readonly vision;
    constructor(vision: VisionService);
    getModel(commodity: Commodity): Promise<{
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
    createSignedUrl(user: AuthenticatedUser, dto: SignedUrlDto): Promise<{
        msg: string;
        data: {
            uploadUrl: string;
            fileUrl: string;
            expiresIn: number;
        };
    }>;
    classify(user: AuthenticatedUser, dto: ClassifyDto): Promise<{
        msg: string;
        data: {
            jobId: string;
            estimatedSeconds: number;
        };
    }>;
}
