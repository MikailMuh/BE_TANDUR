"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    await prisma.onboardingSlide.createMany({
        skipDuplicates: true,
        data: [
            {
                key: 'INTRO',
                order: 1,
                title: 'Mulai dari pekarangan sendiri',
                body: 'Tiga puluh polybag cabai cukup untuk mulai. Tidak perlu sawah.',
                illustration: 'https://cdn.tandur.id/ill/intro-1.svg',
            },
            {
                key: 'KELAS',
                order: 2,
                title: 'Belajar sambil menanam',
                body: 'Kelas Tandur mengajarkan urutan yang benar, bukan tebak-tebakan.',
                illustration: 'https://cdn.tandur.id/ill/intro-2.svg',
            },
            {
                key: 'PERIKSA',
                order: 3,
                title: 'Daunnya kenapa? Foto saja',
                body: 'Periksa Tanaman mengenali gejala dari foto, langsung di perangkatmu.',
                illustration: 'https://cdn.tandur.id/ill/intro-3.svg',
            },
            {
                key: 'WARUNG',
                order: 4,
                title: 'Ada yang lebih dulu mengalami',
                body: 'Warung Tani menyimpan tanya jawab supaya tidak diulang-ulang.',
                illustration: 'https://cdn.tandur.id/ill/intro-4.svg',
            },
        ],
    });
    await prisma.commodityInfo.createMany({
        skipDuplicates: true,
        data: [
            {
                commodity: 'CABAI',
                name: 'Cabai Rawit',
                cycleDays: 90,
                minUnit: '30 polybag',
                estCapitalIdr: 300000,
                iconUrl: 'https://cdn.tandur.id/ic/cabai.svg',
            },
            {
                commodity: 'TERONG',
                name: 'Terong',
                cycleDays: 100,
                minUnit: '20 polybag',
                estCapitalIdr: 250000,
                iconUrl: 'https://cdn.tandur.id/ic/terong.svg',
            },
            {
                commodity: 'PADI',
                name: 'Padi',
                cycleDays: 110,
                minUnit: 'Sawah, minimum 0,1 ha',
                estCapitalIdr: 0,
                iconUrl: 'https://cdn.tandur.id/ic/padi.svg',
            },
        ],
    });
    const level = await prisma.level.upsert({
        where: { commodity_code: { commodity: 'CABAI', code: 'C1' } },
        update: {},
        create: {
            commodity: 'CABAI',
            code: 'C1',
            title: 'Semai & Tanam',
            description: 'Menyiapkan bibit dan menanam cabai rawit dari nol.',
            estimatedMinutes: 40,
            order: 1,
            mapX: 80,
            mapY: 620,
            shapeVariant: 2,
        },
    });
    let unit = await prisma.unit.findFirst({ where: { levelId: level.id, order: 1 } });
    if (!unit) {
        unit = await prisma.unit.create({
            data: { levelId: level.id, title: 'Unit 1 · Menyiapkan Bibit', order: 1 },
        });
    }
    let lessonRow = await prisma.lesson.findFirst({ where: { unitId: unit.id, order: 1 } });
    if (!lessonRow) {
        lessonRow = await prisma.lesson.create({
            data: {
                unitId: unit.id,
                type: 'CARD',
                title: 'Memilih benih cabai yang baik',
                order: 1,
                xpReward: 10,
                estimatedMinutes: 3,
                blocks: [
                    { type: 'HEADING', text: 'Ciri benih cabai berkualitas' },
                    { type: 'PARAGRAPH', text: 'Pilih benih dari buah yang matang sempurna dan sehat.' },
                ],
                sourceReference: 'Balitsa, Petunjuk Teknis Budidaya Cabai, 2023',
                status: 'PUBLISHED',
                publishedAt: new Date(),
            },
        });
    }
    const existingExercise = await prisma.exercise.findFirst({
        where: { lessonId: lessonRow.id, order: 1 },
    });
    if (!existingExercise) {
        await prisma.exercise.create({
            data: {
                lessonId: lessonRow.id,
                prompt: 'Benih cabai terbaik diambil dari buah yang seperti apa?',
                options: [
                    { key: 'A', text: 'Matang sempurna dan sehat' },
                    { key: 'B', text: 'Masih hijau' },
                ],
                correctAnswer: 'A',
                explanation: 'Buah matang sempurna memastikan benih sudah cukup umur untuk berkecambah baik.',
                order: 1,
            },
        });
    }
    const quiz = await prisma.quiz.upsert({
        where: { unitId: unit.id },
        update: {},
        create: { unitId: unit.id, questionCount: 1, passThreshold: 80 },
    });
    const existingQuizQuestion = await prisma.quizQuestion.findFirst({ where: { quizId: quiz.id } });
    if (!existingQuizQuestion) {
        await prisma.quizQuestion.create({
            data: {
                quizId: quiz.id,
                prompt: 'Kapan waktu terbaik menyemai benih cabai?',
                options: [
                    { key: 'A', text: 'Pagi atau sore' },
                    { key: 'B', text: 'Siang saat panas' },
                ],
                correctAnswer: 'A',
            },
        });
    }
    const finalTest = await prisma.finalTest.upsert({
        where: { levelId: level.id },
        update: {},
        create: { levelId: level.id, questionCount: 1, passThreshold: 80 },
    });
    const existingFinalQuestion = await prisma.finalTestQuestion.findFirst({
        where: { testId: finalTest.id },
    });
    if (!existingFinalQuestion) {
        await prisma.finalTestQuestion.create({
            data: {
                testId: finalTest.id,
                prompt: 'Apa tanda benih cabai siap disemai?',
                options: [
                    { key: 'A', text: 'Sudah direndam dan tenggelam' },
                    { key: 'B', text: 'Masih mengapung' },
                ],
                correctAnswer: 'A',
            },
        });
    }
    await prisma.visionModel.upsert({
        where: { commodity_version: { commodity: 'CABAI', version: '1.0.0' } },
        update: {},
        create: {
            commodity: 'CABAI',
            version: '1.0.0',
            fileUrl: 'https://cdn.tandur.id/ml/cabai_v100_fp16.tflite',
            sha256: '9f2c000000000000000000000000000000000000000000000000000000000',
            bytes: 6000000,
            inputSize: 224,
            inputDtype: 'float32',
            quantization: 'FLOAT16',
            labels: ['BERCAK_DAUN', 'SEHAT', 'VIRUS_KUNING_KERITING'],
            confidenceThreshold: 0.7,
            healthyConfidenceThreshold: 0.85,
            fieldTestAccuracy: null,
            note: 'Test akurasi 90.16% (55/61), lab split. Belum diuji foto lapangan.',
            rolloutPercent: 100,
            releasedAt: new Date('2026-08-14T00:00:00Z'),
        },
    });
    await prisma.badge.createMany({
        skipDuplicates: true,
        data: [
            {
                code: 'CABAI_TAHAP_2',
                name: 'Cabai Tahap 2',
                description: 'Menyelesaikan Petak C1 Cabai Rawit',
                iconUrl: 'https://cdn.tandur.id/bg/cabai-tahap-2.svg',
            },
            {
                code: 'STREAK_30',
                name: 'Rajin Sebulan',
                description: 'Runtutan 30 hari berturut-turut',
                iconUrl: 'https://cdn.tandur.id/bg/streak-30.svg',
                target: 30,
            },
        ],
    });
    console.log('Seed selesai: onboarding slides + commodity info + demo curriculum (CABAI C1) + vision model (CABAI v1.0.0) + badges.');
}
main()
    .catch((err) => {
    console.error(err);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map