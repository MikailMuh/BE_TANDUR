import { ReportReason, ReportTargetType } from '@prisma/client';
export declare class ReportContentDto {
    targetType: ReportTargetType;
    targetId: string;
    reason: ReportReason;
    note?: string;
}
