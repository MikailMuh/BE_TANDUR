import { PrismaService } from '../../prisma/prisma.service';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
export declare class OnboardingService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getContent(): Promise<{
        msg: string;
        data: {
            slides: {
                title: string;
                id: string;
                key: string;
                body: string;
                illustration: string;
                order: number;
            }[];
            commodities: {
                name: string;
                commodity: import(".prisma/client").$Enums.Commodity;
                cycleDays: number;
                minUnit: string;
                estCapitalIdr: number;
                iconUrl: string;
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
