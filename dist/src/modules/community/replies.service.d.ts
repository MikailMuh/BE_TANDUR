import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { CreateReplyDto } from './dto/create-reply.dto';
export declare class RepliesService {
    private readonly prisma;
    private readonly gamification;
    constructor(prisma: PrismaService, gamification: GamificationService);
    list(questionId: string, sort?: 'TOP' | 'NEWEST'): Promise<{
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
    loadMoreChildren(parentId: string, limit?: string, cursor?: string): Promise<{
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
    create(userId: string, questionId: string, dto: CreateReplyDto): Promise<{
        msg: string;
        data: {
            replyId: string;
            depth: number;
            xpEarned: number;
        };
    }>;
    markBest(userId: string, replyId: string): Promise<{
        msg: string;
        data: {
            replyId: string;
            questionResolved: boolean;
            authorXpEarned: number;
            authorReputationEarned: number;
        };
    }>;
    unmarkBest(userId: string, replyId: string): Promise<{
        msg: string;
    }>;
    remove(userId: string, replyId: string): Promise<{
        msg: string;
    }>;
    private toNodeWithChildren;
    private toReplyDto;
}
