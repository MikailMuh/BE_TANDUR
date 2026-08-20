import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { LearningService } from './learning.service';
import { SubmitExerciseDto, SubmitFinalTestDto, SubmitQuizDto } from './dto/submit-answers.dto';
export declare class AssessmentService {
    private readonly prisma;
    private readonly gamification;
    private readonly learning;
    constructor(prisma: PrismaService, gamification: GamificationService, learning: LearningService);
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
    submitExercise(userId: string, lessonId: string, dto: SubmitExerciseDto): Promise<{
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
    getUnitQuiz(userId: string, quizId: string): Promise<{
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
    submitUnitQuiz(userId: string, quizId: string, dto: SubmitQuizDto): Promise<{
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
    startFinalTest(userId: string, testId: string): Promise<{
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
    submitFinalTest(userId: string, testId: string, dto: SubmitFinalTestDto): Promise<{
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
    private grade;
    private formatRemaining;
}
