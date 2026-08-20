/**
 * Menanam seluruh Kelas Tandur (Level -> Unit -> Lesson/Exercise, Ujian Unit,
 * Ujian Petak) dari prisma/curriculum/*. Aman dijalankan berulang: baris
 * dicocokkan lewat kunci stabil (commodity+code untuk Level, levelId+order
 * untuk Unit, unitId+order untuk Lesson), sedangkan butir soal selalu ditulis
 * ulang karena tidak punya kunci alami.
 *
 * Dipanggil dari prisma/seed.ts, atau langsung: npm run prisma:seed:curriculum
 */
import { LessonType, PrismaClient } from '@prisma/client';
import { CURRICULUM } from './curriculum';
import { LessonSeed, QuestionSeed } from './curriculum/dsl';

const prismaFromCli = new PrismaClient();

function lessonData(lesson: LessonSeed, unitId: string, order: number) {
  return {
    unitId,
    order,
    type: lesson.type,
    title: lesson.title,
    xpReward: lesson.xpReward,
    estimatedMinutes: lesson.estimatedMinutes ?? null,
    blocks: lesson.blocks ?? undefined,
    sourceReference: lesson.sourceReference ?? null,
    reviewedBy: lesson.reviewedBy ?? null,
    videoKind: lesson.videoKind ?? null,
    youtubeVideoId: lesson.youtubeVideoId ?? null,
    attribution: lesson.attribution ?? null,
    isOfflineCapable: lesson.isOfflineCapable ?? true,
    status: 'PUBLISHED' as const,
    publishedAt: new Date(),
  };
}

function quizQuestionRows(questions: QuestionSeed[], quizId: string) {
  return questions.map((q) => ({
    quizId,
    prompt: q.prompt,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation ?? null,
  }));
}

function finalQuestionRows(questions: QuestionSeed[], testId: string) {
  return questions.map((q) => ({
    testId,
    prompt: q.prompt,
    options: q.options,
    correctAnswer: q.correctAnswer,
  }));
}

export async function seedCurriculum(prisma: PrismaClient) {
  let unitCount = 0;
  let lessonCount = 0;
  let exerciseCount = 0;
  let quizCount = 0;

  for (const level of CURRICULUM) {
    const levelRow = await prisma.level.upsert({
      where: { commodity_code: { commodity: level.commodity, code: level.code } },
      update: {
        title: level.title,
        description: level.description,
        estimatedMinutes: level.estimatedMinutes,
        order: level.order,
        mapX: level.mapX,
        mapY: level.mapY,
        shapeVariant: level.shapeVariant,
      },
      create: {
        commodity: level.commodity,
        code: level.code,
        title: level.title,
        description: level.description,
        estimatedMinutes: level.estimatedMinutes,
        order: level.order,
        mapX: level.mapX,
        mapY: level.mapY,
        shapeVariant: level.shapeVariant,
      },
    });

    // Unit yang tersisa dari versi kurikulum sebelumnya ikut terbuang.
    await prisma.unit.deleteMany({
      where: { levelId: levelRow.id, order: { gt: level.units.length } },
    });

    for (const [unitIndex, unit] of level.units.entries()) {
      const order = unitIndex + 1;
      const existingUnit = await prisma.unit.findFirst({
        where: { levelId: levelRow.id, order },
      });
      const unitRow = existingUnit
        ? await prisma.unit.update({ where: { id: existingUnit.id }, data: { title: unit.title } })
        : await prisma.unit.create({ data: { levelId: levelRow.id, title: unit.title, order } });
      unitCount += 1;

      await prisma.lesson.deleteMany({
        where: { unitId: unitRow.id, order: { gt: unit.lessons.length } },
      });

      for (const [lessonIndex, lesson] of unit.lessons.entries()) {
        const lessonOrder = lessonIndex + 1;
        const existingLesson = await prisma.lesson.findFirst({
          where: { unitId: unitRow.id, order: lessonOrder },
        });
        const data = lessonData(lesson, unitRow.id, lessonOrder);
        const lessonRow = existingLesson
          ? await prisma.lesson.update({ where: { id: existingLesson.id }, data })
          : await prisma.lesson.create({ data });
        lessonCount += 1;

        // Selalu dibersihkan lebih dulu supaya soal dari versi kurikulum lama
        // tidak menempel di lesson yang sekarang bukan latihan.
        await prisma.exercise.deleteMany({ where: { lessonId: lessonRow.id } });

        if (lesson.type === LessonType.EXERCISE_MCQ && lesson.exercises?.length) {
          await prisma.exercise.createMany({
            data: lesson.exercises.map((e, i) => ({
              lessonId: lessonRow.id,
              prompt: e.prompt,
              options: e.options,
              correctAnswer: e.correctAnswer,
              explanation: e.explanation ?? null,
              order: i + 1,
            })),
          });
          exerciseCount += lesson.exercises.length;
        }
      }

      if (unit.quiz?.length) {
        const quiz = await prisma.quiz.upsert({
          where: { unitId: unitRow.id },
          update: { questionCount: unit.quiz.length, passThreshold: 80 },
          create: { unitId: unitRow.id, questionCount: unit.quiz.length, passThreshold: 80 },
        });
        await prisma.quizQuestion.deleteMany({ where: { quizId: quiz.id } });
        await prisma.quizQuestion.createMany({ data: quizQuestionRows(unit.quiz, quiz.id) });
        quizCount += 1;
      } else {
        await prisma.quiz.deleteMany({ where: { unitId: unitRow.id } });
      }
    }

    const finalTest = await prisma.finalTest.upsert({
      where: { levelId: levelRow.id },
      update: { questionCount: level.finalTest.length, passThreshold: 80 },
      create: {
        levelId: levelRow.id,
        questionCount: level.finalTest.length,
        passThreshold: 80,
      },
    });
    await prisma.finalTestQuestion.deleteMany({ where: { testId: finalTest.id } });
    await prisma.finalTestQuestion.createMany({
      data: finalQuestionRows(level.finalTest, finalTest.id),
    });

    // eslint-disable-next-line no-console
    console.log(
      `  ${level.commodity} ${level.code} "${level.title}": ${level.units.length} unit, ` +
        `${level.units.filter((u) => u.quiz?.length).length} ujian unit, ` +
        `${level.finalTest.length} soal ujian petak`,
    );
  }

  return { levels: CURRICULUM.length, unitCount, lessonCount, exerciseCount, quizCount };
}

// Dijalankan langsung lewat `npm run prisma:seed:curriculum`.
if (require.main === module) {
  seedCurriculum(prismaFromCli)
    .then((stats) => {
      // eslint-disable-next-line no-console
      console.log(
        `Kurikulum selesai: ${stats.levels} petak, ${stats.unitCount} unit, ` +
          `${stats.lessonCount} lesson, ${stats.exerciseCount} soal latihan, ` +
          `${stats.quizCount} ujian unit.`,
      );
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error(err);
      process.exit(1);
    })
    .finally(() => prismaFromCli.$disconnect());
}
