import { Commodity } from '@prisma/client';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { LearningService } from './learning.service';
import { AssessmentService } from './assessment.service';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { SaveVideoPositionDto } from './dto/save-video-position.dto';
import { SubmitExerciseDto, SubmitFinalTestDto, SubmitQuizDto } from './dto/submit-answers.dto';
export declare class LearningController {
    private readonly learning;
    private readonly assessment;
    constructor(learning: LearningService, assessment: AssessmentService);
    getMap(user: AuthenticatedUser, commodity: Commodity): Promise<{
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
    getLevel(user: AuthenticatedUser, id: string): Promise<{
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
    getUnitLessons(user: AuthenticatedUser, id: string): Promise<{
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
    getUnitBundle(id: string): Promise<{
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
    getLesson(user: AuthenticatedUser, id: string): Promise<{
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
    savePosition(user: AuthenticatedUser, id: string, dto: SaveVideoPositionDto): Promise<{
        msg: string;
    }>;
    completeLesson(user: AuthenticatedUser, id: string, dto: CompleteLessonDto): Promise<{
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
    getExercise(lessonId: string): Promise<{
        msg: string;
        data: {
            lessonId: string;
            questions: {
                exerciseId: string;
                prompt: string;
                imageUrl: string | null;
                options: import("@prisma/client/runtime/library").JsonValue;
                order: number;
            }[];
        };
    }>;
    submitExercise(user: AuthenticatedUser, lessonId: string, dto: SubmitExerciseDto): Promise<{
        msg: string;
        data: {
            score: number;
            correctCount: number;
            totalCount: number;
            xpEarned: number;
            results: {
                exerciseId: string;
                correct: boolean;
                correctAnswer: string | undefined;
                explanation: string | null | undefined;
            }[];
        };
    }>;
    getQuiz(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
        data: {
            quizId: string;
            unitTitle: string;
            questionCount: number;
            passThreshold: number;
            livesAvailable: number;
            questions: {
                questionId: string;
                prompt: string;
                imageUrl: string | null;
                options: import("@prisma/client/runtime/library").JsonValue;
            }[];
        };
    }>;
    submitQuiz(user: AuthenticatedUser, id: string, dto: SubmitQuizDto): Promise<{
        msg: string;
        data: {
            score: number;
            passed: boolean;
            livesRemaining: number;
            weakTopics: string[];
            correctCount?: undefined;
            totalCount?: undefined;
            livesSpent?: undefined;
            xpEarned?: undefined;
            totalXp?: undefined;
            unitCompleted?: undefined;
            nextUnitId?: undefined;
        };
    } | {
        msg: string;
        data: {
            score: number;
            correctCount: number;
            totalCount: number;
            passed: boolean;
            livesSpent: number;
            livesRemaining: number;
            xpEarned: number;
            totalXp: number;
            unitCompleted: boolean;
            nextUnitId: string | null;
            weakTopics?: undefined;
        };
    }>;
    startFinalTest(user: AuthenticatedUser, id: string): Promise<{
        msg: string;
        data: {
            attemptId: string;
            startedAt: Date;
            expiresAt: Date;
            questions: {
                questionId: string;
                prompt: string;
                imageUrl: string | null;
                options: import("@prisma/client/runtime/library").JsonValue;
            }[];
        };
    }>;
    submitFinalTest(user: AuthenticatedUser, id: string, dto: SubmitFinalTestDto): Promise<{
        msg: string;
        data: {
            score: number;
            passed: boolean;
            cooldownUntil: Date;
            attemptsRemaining: number;
            weakTopics: string[];
            correctCount?: undefined;
            totalCount?: undefined;
            stars?: undefined;
            xpEarned?: undefined;
            totalXp?: undefined;
            levelCompleted?: undefined;
            nextLevelId?: undefined;
            badgeEarned?: undefined;
            celebration?: undefined;
        };
    } | {
        msg: string;
        data: {
            score: number;
            correctCount: number;
            totalCount: number;
            passed: boolean;
            stars: number;
            xpEarned: number;
            totalXp: number;
            levelCompleted: boolean;
            nextLevelId: string | null;
            badgeEarned: string | null;
            celebration: string;
            cooldownUntil?: undefined;
            attemptsRemaining?: undefined;
            weakTopics?: undefined;
        };
    }>;
}
