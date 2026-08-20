import { Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
export declare class LearningService {
    private readonly prisma;
    private readonly gamification;
    constructor(prisma: PrismaService, gamification: GamificationService);
    getMap(userId: string, commodity: Commodity): Promise<{
        msg: string;
        data: {
            commodity: import(".prisma/client").$Enums.Commodity;
            totalXp: number;
            streakDays: number;
            lives: number;
            nextLifeAt: Date | null;
            nodes: {
                levelId: string;
                code: string;
                title: string;
                status: import(".prisma/client").$Enums.NodeStatus;
                progressPercent: number;
                stars: number;
                lockReason: string | undefined;
                shapeVariant: number;
                mapX: number;
                mapY: number;
            }[];
        };
    }>;
    getLevelDetail(userId: string, levelId: string): Promise<{
        msg: string;
        data: {
            levelId: string;
            code: string;
            title: string;
            description: string;
            estimatedMinutes: number;
            units: {
                unitId: string;
                title: string;
                lessonCount: number;
                completedCount: number;
                status: import(".prisma/client").$Enums.NodeStatus;
            }[];
            finalTest: {
                testId: string;
                questionCount: number;
                passThreshold: number;
                status: "LOCKED" | "AVAILABLE";
                lockReason: string | undefined;
            } | null;
        };
    }>;
    getUnitLessons(userId: string, unitId: string): Promise<{
        msg: string;
        data: {
            unitId: string;
            title: string;
            progressPercent: number;
            lessons: {
                lessonId: string;
                type: import(".prisma/client").$Enums.LessonType;
                title: string;
                estimatedMinutes: number | null;
                durationSeconds: number | null;
                xpReward: number;
                status: import(".prisma/client").$Enums.NodeStatus;
                order: number;
                isOfflineCapable: boolean;
            }[];
            quiz: {
                quizId: string;
                questionCount: number;
                passThreshold: number;
                status: "LOCKED" | "AVAILABLE";
            } | null;
        };
    }>;
    getLesson(userId: string, lessonId: string): Promise<{
        msg: string;
        data: {
            videoKind: "EMBED";
            youtubeVideoId: string | null;
            attribution: string | null;
            isOfflineCapable: boolean;
            lessonId: string;
            type: import(".prisma/client").$Enums.LessonType;
            title: string;
            xpReward: number;
            nextLessonId: string | null;
        } | {
            videoKind: "SELF_HOSTED" | null;
            videoUrl360p: string | null;
            videoUrl720p: string | null;
            subtitleUrl: string | null;
            durationSeconds: number | null;
            lastPositionSeconds: number;
            attribution: string | null;
            lessonId: string;
            type: import(".prisma/client").$Enums.LessonType;
            title: string;
            xpReward: number;
            nextLessonId: string | null;
        };
    } | {
        msg: string;
        data: {
            blocks: import("@prisma/client/runtime/library").JsonValue;
            sourceReference: string | null;
            reviewedBy: string | null;
            lessonId: string;
            type: import(".prisma/client").$Enums.LessonType;
            title: string;
            xpReward: number;
            nextLessonId: string | null;
        };
    }>;
    saveVideoPosition(userId: string, lessonId: string, positionSeconds: number): Promise<{
        msg: string;
    }>;
    completeLesson(userId: string, lessonId: string, dto: CompleteLessonDto): Promise<{
        msg: string;
        data: {
            lessonId: string;
            xpEarned: number;
            totalXp: number;
            streakDays: number;
            streakExtended: boolean;
            nextLessonId: string | null;
            unitCompleted: boolean;
            levelCompleted: boolean;
        };
    }>;
    getUnitBundle(unitId: string): Promise<{
        msg: string;
        data: {
            unitId: string;
            totalBytes: number;
            assets: {
                kind: "IMAGE" | "VIDEO";
                url: string;
                bytes: number;
            }[];
            skippedEmbedCount: number;
        };
    }>;
    private assertLessonUnlocked;
    markUnitCompletedIfDone(userId: string, unitId: string): Promise<boolean>;
    markLevelCompleted(userId: string, levelId: string, stars: number): Promise<void>;
}
