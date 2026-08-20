"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssessmentService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
const gamification_service_1 = require("../gamification/gamification.service");
const learning_service_1 = require("./learning.service");
const error_codes_1 = require("../../common/constants/error-codes");
const FINAL_TEST_DURATION_MS = 35 * 60 * 1000;
const FINAL_TEST_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const FINAL_TEST_MAX_ATTEMPTS_PER_DAY = 3;
const QUIZ_PASS_XP = 50;
const FINAL_TEST_PASS_XP = 200;
let AssessmentService = class AssessmentService {
    constructor(prisma, gamification, learning) {
        this.prisma = prisma;
        this.gamification = gamification;
        this.learning = learning;
    }
    async getExercise(lessonId) {
        const exercises = await this.prisma.exercise.findMany({
            where: { lessonId },
            orderBy: { order: 'asc' },
        });
        if (exercises.length === 0)
            throw new common_1.NotFoundException({ msg: 'Latihan tidak ditemukan.' });
        return {
            msg: 'Latihan',
            data: {
                lessonId,
                questions: exercises.map((e) => ({
                    exerciseId: e.id,
                    prompt: e.prompt,
                    imageUrl: e.imageUrl,
                    options: e.options,
                    order: e.order,
                })),
            },
        };
    }
    async submitExercise(userId, lessonId, dto) {
        const exercises = await this.prisma.exercise.findMany({ where: { lessonId } });
        if (exercises.length === 0)
            throw new common_1.NotFoundException({ msg: 'Latihan tidak ditemukan.' });
        const byId = new Map(exercises.map((e) => [e.id, e]));
        const results = dto.answers.map((a) => {
            const exercise = byId.get(a.exerciseId);
            const correct = !!exercise && exercise.correctAnswer === a.answer;
            return {
                exerciseId: a.exerciseId,
                correct,
                correctAnswer: exercise?.correctAnswer,
                explanation: exercise?.explanation,
            };
        });
        const correctCount = results.filter((r) => r.correct).length;
        const totalCount = exercises.length;
        const score = Math.round((correctCount / totalCount) * 100);
        const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
        const xpEarned = Math.round((correctCount / totalCount) * (lesson?.xpReward ?? 10) * 1.5);
        const previousSubmission = await this.prisma.exerciseSubmission.findFirst({
            where: { userId, lessonId },
        });
        const isFirstSubmission = !previousSubmission;
        await this.prisma.exerciseSubmission.create({
            data: {
                userId,
                lessonId,
                score,
                correctCount,
                totalCount,
                durationSeconds: dto.durationSeconds,
            },
        });
        await this.prisma.lessonProgress.upsert({
            where: { userId_lessonId: { userId, lessonId } },
            update: { status: 'COMPLETED', completedAt: new Date() },
            create: { userId, lessonId, status: 'COMPLETED', completedAt: new Date() },
        });
        const xpAwarded = isFirstSubmission ? xpEarned : 0;
        if (isFirstSubmission) {
            await this.gamification.awardXp(userId, xpEarned, client_1.XpReason.EXERCISE_COMPLETED, 'LESSON', lessonId);
        }
        if (lesson)
            await this.learning.markUnitCompletedIfDone(userId, lesson.unitId);
        return {
            msg: 'Jawaban dinilai',
            data: { score, correctCount, totalCount, xpEarned: xpAwarded, results },
        };
    }
    async getUnitQuiz(userId, quizId) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: { questions: true, unit: true },
        });
        if (!quiz)
            throw new common_1.NotFoundException({ msg: 'Kuis tidak ditemukan.' });
        const livesAvailable = await this.gamification.getLivesAvailable(userId);
        if (livesAvailable <= 0) {
            const profile = await this.gamification.getOrCreateProfile(userId);
            throw new common_1.ForbiddenException({
                msg: `Nyawa kamu habis. Pulih lagi dalam ${this.formatRemaining(profile.nextLifeAt)}.`,
                code: error_codes_1.ErrorCode.NO_LIVES_LEFT,
            });
        }
        return {
            msg: 'Kuis siap',
            data: {
                quizId: quiz.id,
                unitTitle: quiz.unit.title,
                questionCount: quiz.questionCount,
                passThreshold: quiz.passThreshold,
                livesAvailable,
                questions: quiz.questions.map((q) => ({
                    questionId: q.id,
                    prompt: q.prompt,
                    imageUrl: q.imageUrl,
                    options: q.options,
                })),
            },
        };
    }
    async submitUnitQuiz(userId, quizId, dto) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: { questions: true },
        });
        if (!quiz)
            throw new common_1.NotFoundException({ msg: 'Kuis tidak ditemukan.' });
        const previousPassedAttempt = await this.prisma.quizAttempt.findFirst({
            where: { userId, quizId, passed: true },
        });
        const isFirstPass = !previousPassedAttempt;
        const { correctCount, totalCount, score } = this.grade(quiz.questions, dto.answers);
        const passed = score >= quiz.passThreshold;
        let livesSpent = 0;
        let livesRemaining = await this.gamification.getLivesAvailable(userId);
        if (!passed) {
            const spend = await this.gamification.spendLife(userId);
            livesSpent = 1;
            livesRemaining = spend.livesRemaining;
        }
        await this.prisma.quizAttempt.create({
            data: { quizId, userId, score, correctCount, totalCount, passed, livesSpent },
        });
        if (!passed) {
            return {
                msg: 'Kuis belum lulus',
                data: { score, passed: false, livesRemaining, weakTopics: [] },
            };
        }
        let xpEarned = 0;
        let totalXp = 0;
        if (isFirstPass) {
            xpEarned = QUIZ_PASS_XP;
            const xp = await this.gamification.awardXp(userId, xpEarned, client_1.XpReason.QUIZ_PASSED, 'QUIZ', quizId);
            totalXp = xp.totalXp;
        }
        else {
            const profile = await this.gamification.getOrCreateProfile(userId);
            xpEarned = 0;
            totalXp = profile.totalXp;
        }
        const unitCompleted = await this.learning.markUnitCompletedIfDone(userId, quiz.unitId);
        const currentUnit = await this.prisma.unit.findUnique({ where: { id: quiz.unitId } });
        const nextUnit = currentUnit
            ? await this.prisma.unit.findFirst({
                where: { levelId: currentUnit.levelId, order: { gt: currentUnit.order } },
                orderBy: { order: 'asc' },
            })
            : null;
        return {
            msg: 'Kuis lulus',
            data: {
                score,
                correctCount,
                totalCount,
                passed: true,
                livesSpent,
                livesRemaining,
                xpEarned,
                totalXp,
                unitCompleted,
                nextUnitId: nextUnit?.id ?? null,
            },
        };
    }
    async startFinalTest(userId, testId) {
        const test = await this.prisma.finalTest.findUnique({
            where: { id: testId },
            include: { questions: true, level: { include: { units: true } } },
        });
        if (!test)
            throw new common_1.NotFoundException({ msg: 'Ujian tidak ditemukan.' });
        const unitIds = test.level.units.map((u) => u.id);
        const unitProgress = await this.prisma.userUnitProgress.findMany({
            where: { userId, unitId: { in: unitIds } },
        });
        const allUnitsDone = unitIds.length > 0 &&
            unitIds.every((id) => unitProgress.find((p) => p.unitId === id)?.status === 'COMPLETED');
        if (!allUnitsDone) {
            throw new common_1.ForbiddenException({
                msg: 'Selesaikan semua unit di petak ini dulu.',
                code: error_codes_1.ErrorCode.CONTENT_LOCKED,
            });
        }
        const startedAt = new Date();
        const expiresAt = new Date(startedAt.getTime() + FINAL_TEST_DURATION_MS);
        const attempt = await this.prisma.finalTestAttempt.create({
            data: { testId, userId, startedAt, expiresAt },
        });
        return {
            msg: 'Ujian dimulai',
            data: {
                attemptId: attempt.id,
                startedAt,
                expiresAt,
                questions: test.questions.map((q) => ({
                    questionId: q.id,
                    prompt: q.prompt,
                    imageUrl: q.imageUrl,
                    options: q.options,
                })),
            },
        };
    }
    async submitFinalTest(userId, testId, dto) {
        const test = await this.prisma.finalTest.findUnique({
            where: { id: testId },
            include: { questions: true },
        });
        if (!test)
            throw new common_1.NotFoundException({ msg: 'Ujian tidak ditemukan.' });
        const attempt = await this.prisma.finalTestAttempt.findUnique({ where: { id: dto.attemptId } });
        if (!attempt || attempt.testId !== testId || attempt.userId !== userId) {
            throw new common_1.NotFoundException({ msg: 'Sesi ujian tidak ditemukan.' });
        }
        if (attempt.submittedAt) {
            throw new common_1.BadRequestException({ msg: 'Ujian ini sudah pernah dikumpulkan.' });
        }
        if (attempt.expiresAt < new Date()) {
            throw new common_1.BadRequestException({ msg: 'Waktu ujian sudah habis.' });
        }
        const previousPassedAttempt = await this.prisma.finalTestAttempt.findFirst({
            where: { userId, testId, passed: true },
        });
        const isFirstPass = !previousPassedAttempt;
        const { correctCount, totalCount, score } = this.grade(test.questions, dto.answers);
        const passed = score >= test.passThreshold;
        const stars = score >= 90 ? 3 : score >= 80 ? 2 : 1;
        const recentAttempts = await this.prisma.finalTestAttempt.count({
            where: {
                testId,
                userId,
                startedAt: { gte: new Date(Date.now() - FINAL_TEST_COOLDOWN_MS) },
            },
        });
        const attemptsRemaining = Math.max(0, FINAL_TEST_MAX_ATTEMPTS_PER_DAY - recentAttempts);
        await this.prisma.finalTestAttempt.update({
            where: { id: attempt.id },
            data: {
                submittedAt: new Date(),
                score,
                correctCount,
                totalCount,
                passed,
                stars: passed ? stars : null,
            },
        });
        if (!passed) {
            return {
                msg: 'Belum lulus',
                data: {
                    score,
                    passed: false,
                    cooldownUntil: new Date(Date.now() + FINAL_TEST_COOLDOWN_MS),
                    attemptsRemaining,
                    weakTopics: [],
                },
            };
        }
        let xpEarned = 0;
        let totalXp = 0;
        if (isFirstPass) {
            xpEarned = FINAL_TEST_PASS_XP;
            const xp = await this.gamification.awardXp(userId, xpEarned, client_1.XpReason.FINAL_TEST_PASSED, 'FINAL_TEST', testId);
            totalXp = xp.totalXp;
        }
        else {
            const profile = await this.gamification.getOrCreateProfile(userId);
            xpEarned = 0;
            totalXp = profile.totalXp;
        }
        await this.learning.markLevelCompleted(userId, test.levelId, stars);
        const level = await this.prisma.level.findUnique({ where: { id: test.levelId } });
        const nextLevel = level
            ? await this.prisma.level.findFirst({
                where: { commodity: level.commodity, order: { gt: level.order } },
                orderBy: { order: 'asc' },
            })
            : null;
        const badgeCode = level ? `${level.commodity}_TAHAP_${level.order + 1}` : undefined;
        const badge = badgeCode ? await this.gamification.awardBadgeIfMissing(userId, badgeCode) : null;
        return {
            msg: 'Selamat, kamu lulus!',
            data: {
                score,
                correctCount,
                totalCount,
                passed: true,
                stars,
                xpEarned,
                totalXp,
                levelCompleted: true,
                nextLevelId: nextLevel?.id ?? null,
                badgeEarned: badge?.code ?? null,
                celebration: 'IRRIGATION',
            },
        };
    }
    grade(questions, answers) {
        const byId = new Map(questions.map((q) => [q.id, q]));
        const correctCount = answers.filter((a) => byId.get(a.questionId)?.correctAnswer === a.answer).length;
        const totalCount = questions.length;
        return {
            correctCount,
            totalCount,
            score: totalCount ? Math.round((correctCount / totalCount) * 100) : 0,
        };
    }
    formatRemaining(nextLifeAt) {
        if (!nextLifeAt)
            return 'beberapa saat';
        const ms = nextLifeAt.getTime() - Date.now();
        if (ms <= 0)
            return 'sesaat lagi';
        const hours = Math.floor(ms / (60 * 60 * 1000));
        const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
        return hours > 0 ? `${hours} jam ${minutes} menit` : `${minutes} menit`;
    }
};
exports.AssessmentService = AssessmentService;
exports.AssessmentService = AssessmentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gamification_service_1.GamificationService,
        learning_service_1.LearningService])
], AssessmentService);
//# sourceMappingURL=assessment.service.js.map