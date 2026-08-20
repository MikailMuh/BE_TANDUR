import { Commodity } from '@prisma/client';
export declare class PublishModelDto {
    commodity: Commodity;
    version: string;
    fileUrl: string;
    sha256: string;
    labels: string[];
    confidenceThreshold?: number;
    healthyConfidenceThreshold?: number;
    inputDtype?: string;
    fieldTestAccuracy?: number;
    note?: string;
    bytes?: number;
}
