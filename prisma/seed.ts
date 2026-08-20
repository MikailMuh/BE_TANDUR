/**
 * Seeds reference data that has no admin UI yet: onboarding slides and
 * commodity info (both read-only content, API_DOCS.md section 2), plus the
 * published Kelas Tandur curriculum (see prisma/curriculum/*, dijalankan lewat
 * seedCurriculum), vision model, and badges. Run with `npm run prisma:seed`.
 */
import { PrismaClient } from '@prisma/client';
import { seedCurriculum } from './seed-curriculum';

const prisma = new PrismaClient();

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

  // Kurikulum lengkap Kelas Tandur: Cabai C1 & C2, Terong T1, Padi P1.
  // Materi, latihan, ujian unit, dan ujian petak ada di prisma/curriculum/*.
  const curriculum = await seedCurriculum(prisma);

  // Cabai v1.0.0, trained 2026-08-14 (PRD.md 7.3.1). Without this row
  // GET /api/vision/model?commodity=CABAI 404s and Save Scan has nothing to
  // reference for thresholds -- both are exercised constantly via Swagger.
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
      // Measured on the 61-image lab test split only; PRD.md 7.3.1 flags this
      // explicitly as not yet validated on real field photos.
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
      {
        code: 'CABAI_TAHAP_3',
        name: 'Cabai Tahap 3',
        description: 'Menyelesaikan Petak C2 Cabai Rawit',
        iconUrl: 'https://cdn.tandur.id/bg/cabai-tahap-3.svg',
      },
      {
        code: 'TERONG_TAHAP_2',
        name: 'Terong Tahap 2',
        description: 'Menyelesaikan Petak T1 Terong',
        iconUrl: 'https://cdn.tandur.id/bg/terong-tahap-2.svg',
      },
      {
        code: 'PADI_TAHAP_2',
        name: 'Padi Tahap 2',
        description: 'Menyelesaikan Petak P1 Padi Sawah',
        iconUrl: 'https://cdn.tandur.id/bg/padi-tahap-2.svg',
      },
    ],
  });

  // eslint-disable-next-line no-console
  console.log(
    `Seed selesai: onboarding slides + commodity info + kurikulum (${curriculum.levels} petak, ` +
      `${curriculum.unitCount} unit, ${curriculum.lessonCount} lesson, ` +
      `${curriculum.exerciseCount} soal latihan, ${curriculum.quizCount} ujian unit) + ` +
      `vision model (CABAI v1.0.0) + badges.`,
  );
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
