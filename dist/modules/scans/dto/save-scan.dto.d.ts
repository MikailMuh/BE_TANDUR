declare class PredictionDto {
    label: string;
    confidence: number;
}
export declare class SaveScanDto {
    plantId: string;
    imageUrl: string;
    modelVersion?: string;
    inferenceMs?: number;
    predictions: PredictionDto[];
    capturedAt: string;
}
export {};
