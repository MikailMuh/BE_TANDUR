import { Commodity } from '@prisma/client';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { QuestionsService } from './questions.service';
import { RepliesService } from './replies.service';
import { EngagementService } from './engagement.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { CreateReplyDto } from './dto/create-reply.dto';
import { VoteDto } from './dto/vote.dto';
import { ReportContentDto } from './dto/report-content.dto';
import { SimilarQuestionsDto } from './dto/similar-questions.dto';
export declare class CommunityController {
    private readonly questions;
    private readonly replies;
    private readonly engagement;
    constructor(questions: QuestionsService, replies: RepliesService, engagement: EngagementService);
    list(commodity?: Commodity, sort?: 'NEWEST' | 'TOP' | 'ACTIVE' | 'UNANSWERED', district?: string, tag?: string, limit?: string, cursor?: string): Promise<{
        msg: string;
        data: {
            items: {
                questionId: string;
                title: string;
                commodity: import(".prisma/client").$Enums.Commodity;
                tags: string[];
                district: string | null;
                author: {
                    userId: string;
                    fullName: string;
                    reputation: number;
                    isVerified: boolean;
                };
                score: number;
                myVote: number;
                replyCount: number;
                hasBestAnswer: boolean;
                isAnswered: boolean;
                createdAt: Date;
            }[];
            nextCursor: string | null;
        };
    }>;
    search(q: string, commodity?: Commodity, limit?: string): Promise<{
        msg: string;
        data: {
            items: {
                questionId: string;
                title: string;
                snippet: string;
                score: number;
                replyCount: number;
                hasBestAnswer: boolean;
            }[];
            nextCursor: null;
        };
    }>;
    similar(dto: SimilarQuestionsDto): Promise<{
        msg: string;
        data: {
            questionId: string;
            title: string;
            replyCount: number;
            hasBestAnswer: boolean;
            similarity: number;
        }[];
    }>;
    create(user: AuthenticatedUser, dto: CreateQuestionDto): Promise<{
        msg: string;
        data: {
            questionId: string;
            title: string;
            xpEarned: number;
        };
    }>;
    tags(commodity?: Commodity): Promise<{
        msg: string;
        data: {
            tag: string;
            count: number;
        }[];
    }>;
    userProfile(id: string): Promise<{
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
    loadMoreChildren(id: string, limit?: string, cursor?: string): Promise<{
        msg: string;
        data: {
            items: {
                replyId: string;
                parentId: string | null;
                body: string;
                author: {
                    userId: string;
                    fullName: string;
                    reputation: number;
                    isVerified: boolean;
                };
                score: number;
                myVote: number;
                depth: number;
                createdAt: Date;
            }[];
            nextCursor: string | null;
        };
    }>;
    voteReply(user: AuthenticatedUser, id: string, dto: VoteDto): Promise<{
        msg: string;
        data: {
            replyId: string;
            score: number;
            myVote: number;
        };
    }>;
    markBest(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
        data: {
            replyId: string;
            questionResolved: boolean;
            authorXpEarned: number;
            authorReputationEarned: number;
        };
    }>;
    unmarkBest(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
    }>;
    removeReply(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
    }>;
    report(user: AuthenticatedUser, dto: ReportContentDto): Promise<{
        msg: string;
        data: {
            reportId: string;
        };
    }>;
    getOne(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
        data: {
            questionId: string;
            title: string;
            body: string;
            commodity: import(".prisma/client").$Enums.Commodity;
            tags: string[];
            district: string | null;
            photos: string[];
            attachedScan: {
                scanId: string;
                imageUrl: string;
                label: string;
            } | null;
            author: {
                userId: string;
                fullName: string;
                reputation: number;
            };
            score: number;
            myVote: number;
            replyCount: number;
            createdAt: Date;
            canEdit: boolean;
        };
    }>;
    update(user: AuthenticatedUser, id: string, dto: UpdateQuestionDto): Promise<{
        msg: string;
        data: {
            questionId: string;
            editedAt: Date | null;
        };
    }>;
    remove(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
    }>;
    voteQuestion(user: AuthenticatedUser, id: string, dto: VoteDto): Promise<{
        msg: string;
        data: {
            questionId: string;
            score: number;
            myVote: number;
        };
    }>;
    listReplies(id: string, sort?: 'TOP' | 'NEWEST'): Promise<{
        msg: string;
        data: {
            bestAnswer: {
                replyId: string;
                parentId: string | null;
                body: string;
                author: {
                    userId: string;
                    fullName: string;
                    reputation: number;
                    isVerified: boolean;
                };
                score: number;
                myVote: number;
                depth: number;
                createdAt: Date;
            } | null;
            items: {
                childCount: number;
                children: {
                    childCount: number;
                    hasMoreChildren: boolean;
                    replyId: string;
                    parentId: string | null;
                    body: string;
                    author: {
                        userId: string;
                        fullName: string;
                        reputation: number;
                        isVerified: boolean;
                    };
                    score: number;
                    myVote: number;
                    depth: number;
                    createdAt: Date;
                }[];
                replyId: string;
                parentId: string | null;
                body: string;
                author: {
                    userId: string;
                    fullName: string;
                    reputation: number;
                    isVerified: boolean;
                };
                score: number;
                myVote: number;
                depth: number;
                createdAt: Date;
            }[];
        };
    }>;
    createReply(user: AuthenticatedUser, id: string, dto: CreateReplyDto): Promise<{
        msg: string;
        data: {
            replyId: string;
            depth: number;
            xpEarned: number;
        };
    }>;
}
