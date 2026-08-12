import { ReportStatus, ScanFlagStatus, Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ResolveReportDto } from './dto/resolve-report.dto';
import { ResolveScanFlagDto } from './dto/resolve-scan-flag.dto';
export declare class AdminModerationService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getReportsQueue(status?: ReportStatus): Promise<{
        msg: string;
        data: {
            reportId: string;
            targetType: import(".prisma/client").$Enums.ReportTargetType;
            targetId: string;
            excerpt: string;
            reason: import(".prisma/client").$Enums.ReportReason;
            reporterCount: number;
            status: import(".prisma/client").$Enums.ReportStatus;
            createdAt: Date;
        }[];
    }>;
    resolveReport(reportId: string, dto: ResolveReportDto): Promise<{
        msg: string;
        data: {
            reportId: string;
            action: import(".prisma/client").$Enums.ReportAction;
            status: string;
        };
    }>;
    getScanFlagsQueue(status?: ScanFlagStatus, commodity?: Commodity): Promise<{
        msg: string;
        data: {
            flagId: string;
            scanId: string;
            imageUrl: string;
            modelLabel: string;
            modelConfidence: number;
            userGuess: string | null;
            note: string | null;
            modelVersion: string | null;
            createdAt: Date;
        }[];
    }>;
    resolveScanFlag(flagId: string, dto: ResolveScanFlagDto): Promise<{
        msg: string;
        data: {
            flagId: string;
            addedToTrainingSet: boolean;
        };
    }>;
    private getExcerpt;
    private removeContent;
}
