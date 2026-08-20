import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { OnboardingService } from './onboarding.service';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
export declare class OnboardingController {
    private readonly onboarding;
    constructor(onboarding: OnboardingService);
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
    complete(user: AuthenticatedUser, dto: CompleteOnboardingDto): Promise<{
        msg: string;
        data: {
            startRoute: string;
            suggestedLevelId: string | null;
        };
    }>;
}
