import { PrismaService } from '../../prisma/prisma.service';
import { ReportContentDto } from './dto/report-content.dto';
export declare class EngagementService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    voteQuestion(userId: string, questionId: string, value: 1 | -1 | 0): Promise<{
        msg: string;
        data: {
            questionId: string;
            score: number;
            myVote: number;
        };
    }>;
    voteReply(userId: string, replyId: string, value: 1 | -1 | 0): Promise<{
        msg: string;
        data: {
            replyId: string;
            score: number;
            myVote: number;
        };
    }>;
    report(userId: string, dto: ReportContentDto): Promise<{
        msg: string;
        data: {
            reportId: string;
        };
    }>;
    getPublicProfile(userId: string): Promise<{
        msg: string;
        data: {
            userId: string;
            fullName: string;
            avatarUrl: string | null;
            reputation: number;
            isVerified: boolean;
            verifiedNote: string | null;
            bestAnswerCount: number;
            questionCount: number;
            replyCount: number;
            topCommodities: import(".prisma/client").$Enums.Commodity[];
            joinedAt: Date;
        };
    }>;
    private applyVote;
    private getMyVote;
}
