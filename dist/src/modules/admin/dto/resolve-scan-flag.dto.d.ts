import { ScanFlagVerdict } from '@prisma/client';
export declare class ResolveScanFlagDto {
    verdict: ScanFlagVerdict;
    correctLabel?: string;
    addToTrainingSet?: boolean;
}
