import { PrismaService } from '../../prisma/prisma.service';
import { UpdateLlmProviderDto } from './dto/update-llm-provider.dto';
export declare class AdminLlmService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getUsage(from?: string, to?: string): Promise<{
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
    updateProvider(providerId: string, dto: UpdateLlmProviderDto): Promise<{
        msg: string;
        data: {
            providerId: string;
            provider: string;
            priorityOrder: number;
            isActive: boolean;
        };
    }>;
    private getHelpfulRate;
}
