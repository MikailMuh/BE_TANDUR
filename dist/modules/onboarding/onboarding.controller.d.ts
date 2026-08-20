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
    complete(user: AuthenticatedUser, dto: CompleteOnboardingDto): Promise<{
        msg: string;
        data: {
            startRoute: string;
            suggestedLevelId: string | null;
        };
    }>;
}
