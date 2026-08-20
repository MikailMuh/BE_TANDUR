import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { XpReason } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { LearningService } from './learning.service';
import { ErrorCode } from '../../common/constants/error-codes';
import { SubmitExerciseDto, SubmitFinalTestDto, SubmitQuizDto } from './dto/submit-answers.dto';

const FINAL_TEST_DURATION_MS = 35 * 60 * 1000;
const FINAL_TEST_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const FINAL_TEST_MAX_ATTEMPTS_PER_DAY = 3;
const QUIZ_PASS_XP = 50;
const FINAL_TEST_PASS_XP = 200;

@Injectable()
export class AssessmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamification: GamificationService,
    private readonly learning: LearningService,
  ) {}

  async getExercise(lessonId: string) {
    const exercises = await this.prisma.exercise.findMany({
      where: { lessonId },
      orderBy: { order: 'asc' },
    });
    if (exercises.length === 0) throw new NotFoundException({ msg: 'Latihan tidak ditemukan.' });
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

  async submitExercise(userId: string, lessonId: string, dto: SubmitExerciseDto) {
    const exercises = await this.prisma.exercise.findMany({ where: { lessonId } });
    if (exercises.length === 0) throw new NotFoundException({ msg: 'Latihan tidak ditemukan.' });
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

    // Read before writing: once the submission below exists, "have they done this
    // before?" can no longer be answered. Same duplicate-XP hole as the lesson,
    // quiz, and final-test paths -- resubmitting the same exercise paid out every
    // single time.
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
    // Retrying an exercise stays allowed and is still recorded and still graded --
    // only the payout is once. Note the consequence: XP is proportional to score,
    // so a weak first attempt locks in weak XP. That is a product decision, not a
    // technical one; paying the difference on improvement would need the existing
    // transaction to be adjusted rather than a second one inserted.
    const xpAwarded = isFirstSubmission ? xpEarned : 0;
    if (isFirstSubmission) {
      await this.gamification.awardXp(
        userId,
        xpEarned,
        XpReason.EXERCISE_COMPLETED,
        'LESSON',
        lessonId,
      );
    }
    if (lesson) await this.learning.markUnitCompletedIfDone(userId, lesson.unitId);

    return {
      msg: 'Jawaban dinilai',
      data: { score, correctCount, totalCount, xpEarned: xpAwarded, results },
    };
  }

  async getUnitQuiz(userId: string, quizId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true, unit: true },
    });
    if (!quiz) throw new NotFoundException({ msg: 'Kuis tidak ditemukan.' });

    const livesAvailable = await this.gamification.getLivesAvailable(userId);
    if (livesAvailable <= 0) {
      const profile = await this.gamification.getOrCreateProfile(userId);
      throw new ForbiddenException({
        msg: `Nyawa kamu habis. Pulih lagi dalam ${this.formatRemaining(profile.nextLifeAt)}.`,
        code: ErrorCode.NO_LIVES_LEFT,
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

  async submitUnitQuiz(userId: string, quizId: string, dto: SubmitQuizDto) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true },
    });
    if (!quiz) throw new NotFoundException({ msg: 'Kuis tidak ditemukan.' });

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
        data: { score, passed: false, livesRemaining, weakTopics: [] as string[] },
      };
    }

    // Guard against duplicate XP awards at the caller level rather than inside
    // GamificationService.awardXp because other XP triggers (e.g. daily scans, community replies)
    // are legitimately repeatable. Filtering globally inside awardXp would block those valid rewards.
    let xpEarned = 0;
    let totalXp = 0;

    if (isFirstPass) {
      xpEarned = QUIZ_PASS_XP;
      const xp = await this.gamification.awardXp(
        userId,
        xpEarned,
        XpReason.QUIZ_PASSED,
        'QUIZ',
        quizId,
      );
      totalXp = xp.totalXp;
    } else {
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

  async startFinalTest(userId: string, testId: string) {
    const test = await this.prisma.finalTest.findUnique({
      where: { id: testId },
      include: { questions: true, level: { include: { units: true } } },
    });
    if (!test) throw new NotFoundException({ msg: 'Ujian tidak ditemukan.' });

    const unitIds = test.level.units.map((u) => u.id);
    const unitProgress = await this.prisma.userUnitProgress.findMany({
      where: { userId, unitId: { in: unitIds } },
    });
    const allUnitsDone =
      unitIds.length > 0 &&
      unitIds.every((id) => unitProgress.find((p) => p.unitId === id)?.status === 'COMPLETED');
    if (!allUnitsDone) {
      throw new ForbiddenException({
        msg: 'Selesaikan semua unit di petak ini dulu.',
        code: ErrorCode.CONTENT_LOCKED,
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

  async submitFinalTest(userId: string, testId: string, dto: SubmitFinalTestDto) {
    const test = await this.prisma.finalTest.findUnique({
      where: { id: testId },
      include: { questions: true },
    });
    if (!test) throw new NotFoundException({ msg: 'Ujian tidak ditemukan.' });

    const attempt = await this.prisma.finalTestAttempt.findUnique({ where: { id: dto.attemptId } });
    if (!attempt || attempt.testId !== testId || attempt.userId !== userId) {
      throw new NotFoundException({ msg: 'Sesi ujian tidak ditemukan.' });
    }
    if (attempt.submittedAt) {
      throw new BadRequestException({ msg: 'Ujian ini sudah pernah dikumpulkan.' });
    }
    if (attempt.expiresAt < new Date()) {
      throw new BadRequestException({ msg: 'Waktu ujian sudah habis.' });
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
          weakTopics: [] as string[],
        },
      };
    }

    // Guard against duplicate XP awards at the caller level rather than inside
    // GamificationService.awardXp because other XP triggers (e.g. daily scans, community replies)
    // are legitimately repeatable. Filtering globally inside awardXp would block those valid rewards.
    let xpEarned = 0;
    let totalXp = 0;

    if (isFirstPass) {
      xpEarned = FINAL_TEST_PASS_XP;
      const xp = await this.gamification.awardXp(
        userId,
        xpEarned,
        XpReason.FINAL_TEST_PASSED,
        'FINAL_TEST',
        testId,
      );
      totalXp = xp.totalXp;
    } else {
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

  private grade(
    questions: { id: string; correctAnswer: string }[],
    answers: { questionId: string; answer: string }[],
  ) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    const correctCount = answers.filter(
      (a) => byId.get(a.questionId)?.correctAnswer === a.answer,
    ).length;
    const totalCount = questions.length;
    return {
      correctCount,
      totalCount,
      score: totalCount ? Math.round((correctCount / totalCount) * 100) : 0,
    };
  }

  private formatRemaining(nextLifeAt: Date | null): string {
    if (!nextLifeAt) return 'beberapa saat';
    const ms = nextLifeAt.getTime() - Date.now();
    if (ms <= 0) return 'sesaat lagi';
    const hours = Math.floor(ms / (60 * 60 * 1000));
    const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
    return hours > 0 ? `${hours} jam ${minutes} menit` : `${minutes} menit`;
  }
}
