import { PrismaService } from '../../prisma/prisma.service';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
export declare class OnboardingService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getContent(): Promise<{
        msg: string;
        data: {
            slides: {
                id: string;
                order: number;
                title: string;
                body: string;
                key: string;
                illustration: string;
            }[];
            commodities: {
                name: string;
                iconUrl: string;
                commodity: import(".prisma/client").$Enums.Commodity;
                cycleDays: number;
                minUnit: string;
                estCapitalIdr: number;
            }[];
        };
    }>;
    complete(userId: string, dto: CompleteOnboardingDto): Promise<{
        msg: string;
        data: {
            startRoute: string;
            suggestedLevelId: string | null;
        };
    }>;
}
