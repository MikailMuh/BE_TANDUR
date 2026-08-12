import { Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { SimilarQuestionsDto } from './dto/similar-questions.dto';
type QuestionSort = 'NEWEST' | 'TOP' | 'ACTIVE' | 'UNANSWERED';
export declare class QuestionsService {
    private readonly prisma;
    private readonly gamification;
    constructor(prisma: PrismaService, gamification: GamificationService);
    list(params: {
        commodity?: Commodity;
        sort?: QuestionSort;
        district?: string;
        tag?: string;
        limit?: string;
        cursor?: string;
    }): Promise<{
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
    findSimilar(dto: SimilarQuestionsDto): Promise<{
        msg: string;
        data: {
            questionId: string;
            title: string;
            replyCount: number;
            hasBestAnswer: boolean;
            similarity: number;
        }[];
    }>;
    create(userId: string, dto: CreateQuestionDto): Promise<{
        msg: string;
        data: {
            questionId: string;
            title: string;
            xpEarned: number;
        };
    }>;
    getOne(userId: string | undefined, id: string): Promise<{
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
    update(userId: string, id: string, dto: UpdateQuestionDto): Promise<{
        msg: string;
        data: {
            questionId: string;
            editedAt: Date | null;
        };
    }>;
    remove(userId: string, id: string): Promise<{
        msg: string;
    }>;
    getTags(commodity?: Commodity): Promise<{
        msg: string;
        data: {
            tag: string;
            count: number;
        }[];
    }>;
    findOwnedOrThrow(userId: string, id: string): Promise<{
        id: string;
        commodity: import(".prisma/client").$Enums.Commodity;
        title: string;
        createdAt: Date;
        photos: string[];
        district: string | null;
        body: string;
        score: number;
        tags: string[];
        fromScanId: string | null;
        hasBestAnswer: boolean;
        authorId: string;
        replyCount: number;
        bestAnswerId: string | null;
        editedAt: Date | null;
        deletedAt: Date | null;
    }>;
    private toListItem;
}
export {};
