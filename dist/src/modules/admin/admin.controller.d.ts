import { Commodity, ContentStatus, ContentType, ReportStatus, ScanFlagStatus } from '@prisma/client';
import { AdminContentService } from './admin-content.service';
import { AdminModerationService } from './admin-moderation.service';
import { AdminVisionService } from './admin-vision.service';
import { AdminRagService } from './admin-rag.service';
import { AdminLlmService } from './admin-llm.service';
import { AdminMetricsService } from './admin-metrics.service';
import { PublishContentDto } from './dto/publish-content.dto';
import { ResolveReportDto } from './dto/resolve-report.dto';
import { ResolveScanFlagDto } from './dto/resolve-scan-flag.dto';
import { PublishModelDto } from './dto/publish-model.dto';
import { AddRagDocumentDto } from './dto/add-rag-document.dto';
import { UpdateLlmProviderDto } from './dto/update-llm-provider.dto';
export declare class AdminController {
    private readonly content;
    private readonly moderation;
    private readonly vision;
    private readonly rag;
    private readonly llm;
    private readonly metrics;
    constructor(content: AdminContentService, moderation: AdminModerationService, vision: AdminVisionService, rag: AdminRagService, llm: AdminLlmService, metrics: AdminMetricsService);
    contentQueue(status?: ContentStatus, type?: ContentType): Promise<{
        msg: string;
        data: {
            contentId: string;
            type: string;
            title: string;
            levelCode: string;
            author: string;
            reviewedBy: string | null;
            status: import(".prisma/client").$Enums.ContentStatus;
            createdAt: Date;
        }[];
    }>;
    publishContent(id: string, dto: PublishContentDto): Promise<{
        msg: string;
        data: {
            contentId: string;
            status: import(".prisma/client").$Enums.ContentStatus;
            publishedAt: Date | null;
        };
    }>;
    reportsQueue(status?: ReportStatus): Promise<{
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
    resolveReport(id: string, dto: ResolveReportDto): Promise<{
        msg: string;
        data: {
            reportId: string;
            action: import(".prisma/client").$Enums.ReportAction;
            status: string;
        };
    }>;
    scanFlagsQueue(status?: ScanFlagStatus, commodity?: Commodity): Promise<{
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
    resolveScanFlag(id: string, dto: ResolveScanFlagDto): Promise<{
        msg: string;
        data: {
            flagId: string;
            addedToTrainingSet: boolean;
        };
    }>;
    visionMetrics(commodity: Commodity, from?: string, to?: string): Promise<{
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
    ragDocuments(commodity?: Commodity): Promise<{
        msg: string;
        data: {
            documentId: string;
            title: string;
            publisher: string;
            year: number;
            sourceUrl: string;
            commodity: import(".prisma/client").$Enums.Commodity | null;
            chunkCount: number;
            indexedAt: Date | null;
        }[];
    }>;
    addRagDocument(dto: AddRagDocumentDto): Promise<{
        msg: string;
        data: {
            documentId: string;
            jobId: string;
        };
    }>;
    removeRagDocument(id: string): Promise<{
        msg: string;
    }>;
    llmUsage(from?: string, to?: string): Promise<{
        msg: string;
        data: {
            totalCalls: number;
            totalCostIdr: number;
            byProvider: {
                provider: string;
                calls: number;
                successRate: number;
                avgLatencyMs: number;
                costIdr: number;
            }[];
            avgCitationsPerAnswer: number;
            helpfulRate: number;
        };
    }>;
    updateLlmProvider(id: string, dto: UpdateLlmProviderDto): Promise<{
        msg: string;
        data: {
            providerId: string;
            provider: string;
            priorityOrder: number;
            isActive: boolean;
        };
    }>;
    platformMetrics(from?: string, to?: string): Promise<{
        msg: string;
        data: {
            users: {
                total: number;
                newThisPeriod: number;
                dau: number;
                mau: number;
            };
            learning: {
                lessonsCompleted: number;
                levelsCompleted: number;
                avgStreakDays: number;
                levelCompletionRate: number;
            };
            scan: {
                totalScans: number;
                activePlants: number;
                scansPerActiveUser: number;
                discussionRate: number;
            };
            community: {
                questions: number;
                replies: number;
                answeredWithin24h: number;
                bestAnswerRate: number;
            };
        };
    }>;
}
