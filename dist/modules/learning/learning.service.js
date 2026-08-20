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
exports.LearningService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../../prisma/prisma.service");
const gamification_service_1 = require("../gamification/gamification.service");
const error_codes_1 = require("../../common/constants/error-codes");
const progress_util_1 = require("./progress.util");
const VIDEO_COMPLETE_MIN_WATCHED_PERCENT = 90;
let LearningService = class LearningService {
    constructor(prisma, gamification) {
        this.prisma = prisma;
        this.gamification = gamification;
    }
    async getMap(userId, commodity) {
        const levels = await this.prisma.level.findMany({
            where: { commodity },
            orderBy: { order: 'asc' },
        });
        if (levels.length === 0) {
            throw new common_1.NotFoundException({ msg: 'Komoditas tidak dikenal.' });
        }
        const progressRows = await this.prisma.userLevelProgress.findMany({
            where: { userId, levelId: { in: levels.map((l) => l.id) } },
        });
        const progressByLevel = new Map(progressRows.map((p) => [p.levelId, p]));
        let previousCompleted = true;
        const nodes = levels.map((level) => {
            const progress = progressByLevel.get(level.id);
            const status = (0, progress_util_1.statusForOrder)(level.order, progress?.status, previousCompleted);
            previousCompleted = status === progress_util_1.STATUS.COMPLETED || status === progress_util_1.STATUS.PERFECT;
            return {
                levelId: level.id,
                code: level.code,
                title: level.title,
                status,
                progressPercent: progress?.progressPercent ?? 0,
                stars: progress?.stars ?? 0,
                lockReason: status === progress_util_1.STATUS.LOCKED ? `Selesaikan ${level.code} sebelumnya dulu` : undefined,
                shapeVariant: level.shapeVariant,
                mapX: level.mapX,
                mapY: level.mapY,
            };
        });
        const profile = await this.gamification.getOrCreateProfile(userId);
        return {
            msg: 'Peta',
            data: {
                commodity,
                totalXp: profile.totalXp,
                streakDays: profile.streakDays,
                lives: await this.gamification.getLivesAvailable(userId),
                nextLifeAt: profile.nextLifeAt,
                nodes,
            },
        };
    }
    async getLevelDetail(userId, levelId) {
        const level = await this.prisma.level.findUnique({
            where: { id: levelId },
            include: { units: { orderBy: { order: 'asc' } }, finalTest: true },
        });
        if (!level)
            throw new common_1.NotFoundException({ msg: 'Petak tidak ditemukan.' });
        const unitIds = level.units.map((u) => u.id);
        const [unitProgressRows, lessonCounts, completedCounts] = await Promise.all([
            this.prisma.userUnitProgress.findMany({ where: { userId, unitId: { in: unitIds } } }),
            this.prisma.lesson.groupBy({
                by: ['unitId'],
                where: { unitId: { in: unitIds } },
                _count: true,
            }),
            this.prisma.lessonProgress.groupBy({
                by: ['lessonId'],
                where: { userId, status: progress_util_1.STATUS.COMPLETED, lesson: { unitId: { in: unitIds } } },
            }),
        ]);
        const unitProgressByUnit = new Map(unitProgressRows.map((p) => [p.unitId, p]));
        const lessonCountByUnit = new Map(lessonCounts.map((c) => [c.unitId, c._count]));
        const completedLessonIds = new Set(completedCounts.map((c) => c.lessonId));
        const completedLessons = await this.prisma.lesson.findMany({
            where: { id: { in: [...completedLessonIds] } },
            select: { id: true, unitId: true },
        });
        const completedCountByUnit = new Map();
        for (const l of completedLessons) {
            completedCountByUnit.set(l.unitId, (completedCountByUnit.get(l.unitId) ?? 0) + 1);
        }
        let previousUnitCompleted = true;
        const units = level.units.map((unit) => {
            const progress = unitProgressByUnit.get(unit.id);
            const status = (0, progress_util_1.statusForOrder)(unit.order, progress?.status, previousUnitCompleted);
            previousUnitCompleted = status === progress_util_1.STATUS.COMPLETED;
            return {
                unitId: unit.id,
                title: unit.title,
                lessonCount: lessonCountByUnit.get(unit.id) ?? 0,
                completedCount: completedCountByUnit.get(unit.id) ?? 0,
                status,
            };
        });
        const allUnitsCompleted = units.every((u) => u.status === progress_util_1.STATUS.COMPLETED);
        return {
            msg: 'Petak ditemukan',
            data: {
                levelId: level.id,
                code: level.code,
                title: level.title,
                description: level.description,
                estimatedMinutes: level.estimatedMinutes,
                units,
                finalTest: level.finalTest && {
                    testId: level.finalTest.id,
                    questionCount: level.finalTest.questionCount,
                    passThreshold: level.finalTest.passThreshold,
                    status: allUnitsCompleted ? progress_util_1.STATUS.AVAILABLE : progress_util_1.STATUS.LOCKED,
                    lockReason: allUnitsCompleted ? undefined : 'Selesaikan semua unit dulu',
                },
            },
        };
    }
    async getUnitLessons(userId, unitId) {
        const unit = await this.prisma.unit.findUnique({
            where: { id: unitId },
            include: { lessons: { orderBy: { order: 'asc' } }, quiz: true },
        });
        if (!unit)
            throw new common_1.NotFoundException({ msg: 'Unit tidak ditemukan.' });
        const progressRows = await this.prisma.lessonProgress.findMany({
            where: { userId, lessonId: { in: unit.lessons.map((l) => l.id) } },
        });
        const progressByLesson = new Map(progressRows.map((p) => [p.lessonId, p]));
        let previousCompleted = true;
        const lessons = unit.lessons.map((lesson) => {
            const progress = progressByLesson.get(lesson.id);
            const status = (0, progress_util_1.statusForOrder)(lesson.order, progress?.status, previousCompleted);
            previousCompleted = status === progress_util_1.STATUS.COMPLETED;
            return {
                lessonId: lesson.id,
                type: lesson.type,
                title: lesson.title,
                estimatedMinutes: lesson.estimatedMinutes,
                durationSeconds: lesson.durationSeconds,
                xpReward: lesson.xpReward,
                status,
                order: lesson.order,
                isOfflineCapable: lesson.isOfflineCapable,
            };
        });
        const allLessonsCompleted = lessons.every((l) => l.status === progress_util_1.STATUS.COMPLETED);
        const completedCount = lessons.filter((l) => l.status === progress_util_1.STATUS.COMPLETED).length;
        return {
            msg: 'Lesson',
            data: {
                unitId: unit.id,
                title: unit.title,
                progressPercent: lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0,
                lessons,
                quiz: unit.quiz && {
                    quizId: unit.quiz.id,
                    questionCount: unit.quiz.questionCount,
                    passThreshold: unit.quiz.passThreshold,
                    status: allLessonsCompleted ? progress_util_1.STATUS.AVAILABLE : progress_util_1.STATUS.LOCKED,
                },
            },
        };
    }
    async getLesson(userId, lessonId) {
        const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
        if (!lesson)
            throw new common_1.NotFoundException({ msg: 'Lesson tidak ditemukan.' });
        await this.assertLessonUnlocked(userId, lesson);
        await this.prisma.lessonProgress.upsert({
            where: { userId_lessonId: { userId, lessonId } },
            update: {},
            create: { userId, lessonId, status: progress_util_1.STATUS.IN_PROGRESS },
        });
        const nextLesson = await this.prisma.lesson.findFirst({
            where: { unitId: lesson.unitId, order: { gt: lesson.order } },
            orderBy: { order: 'asc' },
        });
        const base = {
            lessonId: lesson.id,
            type: lesson.type,
            title: lesson.title,
            xpReward: lesson.xpReward,
            nextLessonId: nextLesson?.id ?? null,
        };
        if (lesson.type === client_1.LessonType.VIDEO) {
            const progress = await this.prisma.lessonProgress.findUnique({
                where: { userId_lessonId: { userId, lessonId } },
            });
            return {
                msg: 'Lesson ditemukan',
                data: lesson.videoKind === 'EMBED'
                    ? {
                        ...base,
                        videoKind: lesson.videoKind,
                        youtubeVideoId: lesson.youtubeVideoId,
                        attribution: lesson.attribution,
                        isOfflineCapable: lesson.isOfflineCapable,
                    }
                    : {
                        ...base,
                        videoKind: lesson.videoKind,
                        videoUrl360p: lesson.videoUrl360p,
                        videoUrl720p: lesson.videoUrl720p,
                        subtitleUrl: lesson.subtitleUrl,
                        durationSeconds: lesson.durationSeconds,
                        lastPositionSeconds: progress?.lastPositionSeconds ?? 0,
                        attribution: lesson.attribution,
                    },
            };
        }
        return {
            msg: 'Lesson ditemukan',
            data: {
                ...base,
                blocks: lesson.blocks,
                sourceReference: lesson.sourceReference,
                reviewedBy: lesson.reviewedBy,
            },
        };
    }
    async saveVideoPosition(userId, lessonId, positionSeconds) {
        const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
        if (!lesson)
            throw new common_1.NotFoundException({ msg: 'Lesson tidak ditemukan.' });
        await this.prisma.lessonProgress.upsert({
            where: { userId_lessonId: { userId, lessonId } },
            update: { lastPositionSeconds: positionSeconds },
            create: {
                userId,
                lessonId,
                status: progress_util_1.STATUS.IN_PROGRESS,
                lastPositionSeconds: positionSeconds,
            },
        });
        return { msg: 'Posisi tersimpan' };
    }
    async completeLesson(userId, lessonId, dto) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId },
            include: { unit: true },
        });
        if (!lesson)
            throw new common_1.NotFoundException({ msg: 'Lesson tidak ditemukan.' });
        if (lesson.type === client_1.LessonType.VIDEO &&
            (dto.watchedPercent ?? 0) < VIDEO_COMPLETE_MIN_WATCHED_PERCENT) {
            throw new common_1.BadRequestException({
                msg: `Video baru ditonton ${dto.watchedPercent ?? 0} persen. Minimal ${VIDEO_COMPLETE_MIN_WATCHED_PERCENT} persen.`,
            });
        }
        const existingProgress = await this.prisma.lessonProgress.findUnique({
            where: { userId_lessonId: { userId, lessonId } },
        });
        const isFirstCompletion = existingProgress?.status !== progress_util_1.STATUS.COMPLETED;
        await this.prisma.lessonProgress.upsert({
            where: { userId_lessonId: { userId, lessonId } },
            update: {
                status: progress_util_1.STATUS.COMPLETED,
                watchedPercent: dto.watchedPercent,
                completedAt: new Date(),
            },
            create: {
                userId,
                lessonId,
                status: progress_util_1.STATUS.COMPLETED,
                watchedPercent: dto.watchedPercent,
                completedAt: new Date(),
            },
        });
        let xpEarned = 0;
        let totalXp = 0;
        let streakDays = 0;
        let streakExtended = false;
        if (isFirstCompletion) {
            const xp = await this.gamification.awardXp(userId, lesson.xpReward, client_1.XpReason.LESSON_COMPLETED, 'LESSON', lessonId);
            xpEarned = lesson.xpReward;
            totalXp = xp.totalXp;
            streakDays = xp.streakDays;
            streakExtended = xp.streakExtended;
        }
        else {
            const profile = await this.gamification.getOrCreateProfile(userId);
            xpEarned = 0;
            totalXp = profile.totalXp;
            streakDays = profile.streakDays;
            streakExtended = false;
        }
        const nextLesson = await this.prisma.lesson.findFirst({
            where: { unitId: lesson.unitId, order: { gt: lesson.order } },
            orderBy: { order: 'asc' },
        });
        const unitCompleted = await this.markUnitCompletedIfDone(userId, lesson.unitId);
        return {
            msg: 'Lesson selesai',
            data: {
                lessonId,
                xpEarned,
                totalXp,
                streakDays,
                streakExtended,
                nextLessonId: nextLesson?.id ?? null,
                unitCompleted,
                levelCompleted: false,
            },
        };
    }
    async getUnitBundle(unitId) {
        const unit = await this.prisma.unit.findUnique({
            where: { id: unitId },
            include: { lessons: true },
        });
        if (!unit)
            throw new common_1.NotFoundException({ msg: 'Unit tidak ditemukan.' });
        let skippedEmbedCount = 0;
        const assets = [];
        for (const lesson of unit.lessons) {
            if (lesson.type === client_1.LessonType.VIDEO) {
                if (lesson.videoKind === 'EMBED' || !lesson.isOfflineCapable) {
                    skippedEmbedCount += 1;
                    continue;
                }
                if (lesson.videoUrl360p)
                    assets.push({ kind: 'VIDEO', url: lesson.videoUrl360p, bytes: 0 });
            }
            else {
                for (const block of lesson.blocks ?? []) {
                    if (block.type === 'IMAGE' && block.url)
                        assets.push({ kind: 'IMAGE', url: block.url, bytes: 0 });
                }
            }
        }
        return {
            msg: 'Paket unduhan',
            data: {
                unitId,
                totalBytes: assets.reduce((sum, a) => sum + a.bytes, 0),
                assets,
                skippedEmbedCount,
            },
        };
    }
    async assertLessonUnlocked(userId, lesson) {
        if (lesson.order <= 1)
            return;
        const previous = await this.prisma.lesson.findFirst({
            where: { unitId: lesson.unitId, order: lesson.order - 1 },
        });
        if (!previous)
            return;
        const previousProgress = await this.prisma.lessonProgress.findUnique({
            where: { userId_lessonId: { userId, lessonId: previous.id } },
        });
        if (previousProgress?.status !== progress_util_1.STATUS.COMPLETED) {
            throw new common_1.ForbiddenException({
                msg: 'Lesson terkunci. Selesaikan lesson sebelumnya dulu.',
                code: error_codes_1.ErrorCode.CONTENT_LOCKED,
            });
        }
    }
    async markUnitCompletedIfDone(userId, unitId) {
        const lessons = await this.prisma.lesson.findMany({ where: { unitId }, select: { id: true } });
        const completedCount = await this.prisma.lessonProgress.count({
            where: { userId, lessonId: { in: lessons.map((l) => l.id) }, status: progress_util_1.STATUS.COMPLETED },
        });
        const done = lessons.length > 0 && completedCount === lessons.length;
        await this.prisma.userUnitProgress.upsert({
            where: { userId_unitId: { userId, unitId } },
            update: { status: done ? progress_util_1.STATUS.COMPLETED : progress_util_1.STATUS.IN_PROGRESS, completedCount },
            create: {
                userId,
                unitId,
                status: done ? progress_util_1.STATUS.COMPLETED : progress_util_1.STATUS.IN_PROGRESS,
                completedCount,
            },
        });
        return done;
    }
    async markLevelCompleted(userId, levelId, stars) {
        await this.prisma.userLevelProgress.upsert({
            where: { userId_levelId: { userId, levelId } },
            update: { status: progress_util_1.STATUS.COMPLETED, progressPercent: 100, stars, completedAt: new Date() },
            create: {
                userId,
                levelId,
                status: progress_util_1.STATUS.COMPLETED,
                progressPercent: 100,
                stars,
                completedAt: new Date(),
            },
        });
    }
};
exports.LearningService = LearningService;
exports.LearningService = LearningService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gamification_service_1.GamificationService])
], LearningService);
//# sourceMappingURL=learning.service.js.map