import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Commodity, LessonType, XpReason } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { ErrorCode } from '../../common/constants/error-codes';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { STATUS, statusForOrder } from './progress.util';

const VIDEO_COMPLETE_MIN_WATCHED_PERCENT = 90;

@Injectable()
export class LearningService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamification: GamificationService,
  ) {}

  async getMap(userId: string, commodity: Commodity) {
    const levels = await this.prisma.level.findMany({
      where: { commodity },
      orderBy: { order: 'asc' },
    });
    if (levels.length === 0) {
      throw new NotFoundException({ msg: 'Komoditas tidak dikenal.' });
    }

    const progressRows = await this.prisma.userLevelProgress.findMany({
      where: { userId, levelId: { in: levels.map((l) => l.id) } },
    });
    const progressByLevel = new Map(progressRows.map((p) => [p.levelId, p]));

    let previousCompleted = true; // first level always unlockable
    const nodes = levels.map((level) => {
      const progress = progressByLevel.get(level.id);
      const status = statusForOrder(level.order, progress?.status, previousCompleted);
      previousCompleted = status === STATUS.COMPLETED || status === STATUS.PERFECT;
      return {
        levelId: level.id,
        code: level.code,
        title: level.title,
        status,
        progressPercent: progress?.progressPercent ?? 0,
        stars: progress?.stars ?? 0,
        lockReason:
          status === STATUS.LOCKED ? `Selesaikan ${level.code} sebelumnya dulu` : undefined,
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

  async getLevelDetail(userId: string, levelId: string) {
    const level = await this.prisma.level.findUnique({
      where: { id: levelId },
      include: { units: { orderBy: { order: 'asc' } }, finalTest: true },
    });
    if (!level) throw new NotFoundException({ msg: 'Petak tidak ditemukan.' });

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
        where: { userId, status: STATUS.COMPLETED, lesson: { unitId: { in: unitIds } } },
      }),
    ]);
    const unitProgressByUnit = new Map(unitProgressRows.map((p) => [p.unitId, p]));
    const lessonCountByUnit = new Map(lessonCounts.map((c) => [c.unitId, c._count]));
    const completedLessonIds = new Set(completedCounts.map((c) => c.lessonId));
    const completedLessons = await this.prisma.lesson.findMany({
      where: { id: { in: [...completedLessonIds] } },
      select: { id: true, unitId: true },
    });
    const completedCountByUnit = new Map<string, number>();
    for (const l of completedLessons) {
      completedCountByUnit.set(l.unitId, (completedCountByUnit.get(l.unitId) ?? 0) + 1);
    }

    let previousUnitCompleted = true;
    const units = level.units.map((unit) => {
      const progress = unitProgressByUnit.get(unit.id);
      const status = statusForOrder(unit.order, progress?.status, previousUnitCompleted);
      previousUnitCompleted = status === STATUS.COMPLETED;
      return {
        unitId: unit.id,
        title: unit.title,
        lessonCount: lessonCountByUnit.get(unit.id) ?? 0,
        completedCount: completedCountByUnit.get(unit.id) ?? 0,
        status,
      };
    });

    const allUnitsCompleted = units.every((u) => u.status === STATUS.COMPLETED);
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
          status: allUnitsCompleted ? STATUS.AVAILABLE : STATUS.LOCKED,
          lockReason: allUnitsCompleted ? undefined : 'Selesaikan semua unit dulu',
        },
      },
    };
  }

  async getUnitLessons(userId: string, unitId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: unitId },
      include: { lessons: { orderBy: { order: 'asc' } }, quiz: true },
    });
    if (!unit) throw new NotFoundException({ msg: 'Unit tidak ditemukan.' });

    const progressRows = await this.prisma.lessonProgress.findMany({
      where: { userId, lessonId: { in: unit.lessons.map((l) => l.id) } },
    });
    const progressByLesson = new Map(progressRows.map((p) => [p.lessonId, p]));

    let previousCompleted = true;
    const lessons = unit.lessons.map((lesson) => {
      const progress = progressByLesson.get(lesson.id);
      const status = statusForOrder(lesson.order, progress?.status, previousCompleted);
      previousCompleted = status === STATUS.COMPLETED;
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

    const allLessonsCompleted = lessons.every((l) => l.status === STATUS.COMPLETED);
    const completedCount = lessons.filter((l) => l.status === STATUS.COMPLETED).length;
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
          status: allLessonsCompleted ? STATUS.AVAILABLE : STATUS.LOCKED,
        },
      },
    };
  }

  async getLesson(userId: string, lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) throw new NotFoundException({ msg: 'Lesson tidak ditemukan.' });
    await this.assertLessonUnlocked(userId, lesson);

    await this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {},
      create: { userId, lessonId, status: STATUS.IN_PROGRESS },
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

    if (lesson.type === LessonType.VIDEO) {
      const progress = await this.prisma.lessonProgress.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
      });
      return {
        msg: 'Lesson ditemukan',
        data:
          lesson.videoKind === 'EMBED'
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

  async saveVideoPosition(userId: string, lessonId: string, positionSeconds: number) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) throw new NotFoundException({ msg: 'Lesson tidak ditemukan.' });

    await this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: { lastPositionSeconds: positionSeconds },
      create: {
        userId,
        lessonId,
        status: STATUS.IN_PROGRESS,
        lastPositionSeconds: positionSeconds,
      },
    });
    return { msg: 'Posisi tersimpan' };
  }

  async completeLesson(userId: string, lessonId: string, dto: CompleteLessonDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { unit: true },
    });
    if (!lesson) throw new NotFoundException({ msg: 'Lesson tidak ditemukan.' });

    if (
      lesson.type === LessonType.VIDEO &&
      (dto.watchedPercent ?? 0) < VIDEO_COMPLETE_MIN_WATCHED_PERCENT
    ) {
      throw new BadRequestException({
        msg: `Video baru ditonton ${dto.watchedPercent ?? 0} persen. Minimal ${VIDEO_COMPLETE_MIN_WATCHED_PERCENT} persen.`,
      });
    }

    const existingProgress = await this.prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId } },
    });
    const isFirstCompletion = existingProgress?.status !== STATUS.COMPLETED;

    await this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: {
        status: STATUS.COMPLETED,
        watchedPercent: dto.watchedPercent,
        completedAt: new Date(),
      },
      create: {
        userId,
        lessonId,
        status: STATUS.COMPLETED,
        watchedPercent: dto.watchedPercent,
        completedAt: new Date(),
      },
    });

    // Guard against duplicate XP awards at the caller level rather than inside
    // GamificationService.awardXp because other XP triggers (e.g. daily scans, community replies)
    // are legitimately repeatable. Filtering globally inside awardXp would block those valid rewards.
    let xpEarned = 0;
    let totalXp = 0;
    let streakDays = 0;
    let streakExtended = false;

    if (isFirstCompletion) {
      const xp = await this.gamification.awardXp(
        userId,
        lesson.xpReward,
        XpReason.LESSON_COMPLETED,
        'LESSON',
        lessonId,
      );
      xpEarned = lesson.xpReward;
      totalXp = xp.totalXp;
      streakDays = xp.streakDays;
      streakExtended = xp.streakExtended;
    } else {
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

  async getUnitBundle(unitId: string) {
    const unit = await this.prisma.unit.findUnique({
      where: { id: unitId },
      include: { lessons: true },
    });
    if (!unit) throw new NotFoundException({ msg: 'Unit tidak ditemukan.' });

    let skippedEmbedCount = 0;
    const assets: { kind: 'IMAGE' | 'VIDEO'; url: string; bytes: number }[] = [];
    for (const lesson of unit.lessons) {
      if (lesson.type === LessonType.VIDEO) {
        if (lesson.videoKind === 'EMBED' || !lesson.isOfflineCapable) {
          skippedEmbedCount += 1;
          continue;
        }
        if (lesson.videoUrl360p) assets.push({ kind: 'VIDEO', url: lesson.videoUrl360p, bytes: 0 });
      } else {
        for (const block of (lesson.blocks as { type: string; url?: string }[] | null) ?? []) {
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

  private async assertLessonUnlocked(
    userId: string,
    lesson: { id: string; unitId: string; order: number },
  ) {
    if (lesson.order <= 1) return;
    const previous = await this.prisma.lesson.findFirst({
      where: { unitId: lesson.unitId, order: lesson.order - 1 },
    });
    if (!previous) return;
    const previousProgress = await this.prisma.lessonProgress.findUnique({
      where: { userId_lessonId: { userId, lessonId: previous.id } },
    });
    if (previousProgress?.status !== STATUS.COMPLETED) {
      throw new ForbiddenException({
        msg: 'Lesson terkunci. Selesaikan lesson sebelumnya dulu.',
        code: ErrorCode.CONTENT_LOCKED,
      });
    }
  }

  /** Upserts UserUnitProgress and reports whether the unit just became fully completed. Next-unit/next-level unlocking is derived dynamically at read time (see statusForOrder in getLevelDetail/getMap), so no explicit "unlock" write is needed here. */
  async markUnitCompletedIfDone(userId: string, unitId: string): Promise<boolean> {
    const lessons = await this.prisma.lesson.findMany({ where: { unitId }, select: { id: true } });
    const completedCount = await this.prisma.lessonProgress.count({
      where: { userId, lessonId: { in: lessons.map((l) => l.id) }, status: STATUS.COMPLETED },
    });
    const done = lessons.length > 0 && completedCount === lessons.length;
    await this.prisma.userUnitProgress.upsert({
      where: { userId_unitId: { userId, unitId } },
      update: { status: done ? STATUS.COMPLETED : STATUS.IN_PROGRESS, completedCount },
      create: {
        userId,
        unitId,
        status: done ? STATUS.COMPLETED : STATUS.IN_PROGRESS,
        completedCount,
      },
    });
    return done;
  }

  /** Exposed for AssessmentService (quiz/final-test completion also needs to flip these rows). */
  async markLevelCompleted(userId: string, levelId: string, stars: number) {
    await this.prisma.userLevelProgress.upsert({
      where: { userId_levelId: { userId, levelId } },
      update: { status: STATUS.COMPLETED, progressPercent: 100, stars, completedAt: new Date() },
      create: {
        userId,
        levelId,
        status: STATUS.COMPLETED,
        progressPercent: 100,
        stars,
        completedAt: new Date(),
      },
    });
  }
}
