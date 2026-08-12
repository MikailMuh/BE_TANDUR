import { ScanFlagReason } from '@prisma/client';
export declare class FlagScanDto {
    reason: ScanFlagReason;
    userGuess?: string;
    note?: string;
}
