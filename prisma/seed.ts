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

  // Vision models v1.0.0, trained 2026-08-14 (PRD.md 7.3.1). Without these rows,
  // GET /api/vision/model?commodity=... returns 404 and Save Scan cannot resolve thresholds.
  const CDN = 'https://znsifcxggkbvpbcstawe.supabase.co/storage/v1/object/public/models';

  const visionModels = [
    {
      commodity: 'CABAI' as const,
      fileUrl: `${CDN}/cabai/cabai_v100_fp16.tflite`,
      sha256: '0c8b84f896736fb0b63645ef60585f1b528e46137d524919802620e5a74facc5',
      bytes: 5996812,
      inputSize: 224,
      // Array order is a contract: model output layer indices map directly to these labels.
      labels: ['BERCAK_DAUN', 'SEHAT', 'VIRUS_KUNING_KERITING'],
      healthyConfidenceThreshold: 0.85,
      note: 'Akurasi uji 90,16% dari 61 foto saja. Foto daun tunggal latar polos, BELUM diuji pada foto lapangan asli.',
    },
    {
      commodity: 'TERONG' as const,
      fileUrl: `${CDN}/terong/terong_v100_fp16.tflite`,
      sha256: '3c301079ce022e89d46a467fdeb4a059b480200507699ea0b1aa5e009d54f748',
      bytes: 5995556,
      inputSize: 224,
      // Array order is a contract: model output layer indices map directly to these labels.
      labels: [
        'SEHAT',
        'HAMA_SERANGGA',
        'BERCAK_DAUN',
        'VIRUS_MOSAIK',
        'DAUN_KERDIL',
        'EMBUN_TEPUNG_PUTIH',
        'LAYU',
      ],
      healthyConfidenceThreshold: 0.9,
      note: 'Akurasi uji 86,27% dari 204 foto.',
    },
    {
      commodity: 'PADI' as const,
      fileUrl: `${CDN}/padi/padi_v100_fp16.tflite`,
      sha256: 'c8ab7da9e5d4387c6b1befc737252f3d470e834e370916a16df4bf379aa8c5ab',
      bytes: 5987608,
      inputSize: 320, // Padi model uses 320x320 input dimensions, distinct from Cabai/Terong 224x224.
      // Array order is a contract: model output layer indices map directly to these labels.
      labels: ['BERCAK_COKELAT', 'BLAS_DAUN', 'SEHAT'],
      healthyConfidenceThreshold: 0.9,
      note: 'Akurasi uji 90,89% dari 417 foto. Hanya mengenali 3 kondisi; tungro, hispa, dan hawar tidak dikenali.',
    },
  ];

  for (const vm of visionModels) {
    const modelData = {
      commodity: vm.commodity,
      version: '1.0.0',
      fileUrl: vm.fileUrl,
      sha256: vm.sha256,
      bytes: vm.bytes,
      inputSize: vm.inputSize,
      inputDtype: 'float32',
      quantization: 'FLOAT16',
      labels: vm.labels,
      confidenceThreshold: 0.7,
      healthyConfidenceThreshold: vm.healthyConfidenceThreshold,
      fieldTestAccuracy: null,
      note: vm.note,
      rolloutPercent: 100,
      releasedAt: new Date('2026-08-14T00:00:00Z'),
    };

    // The update block must be explicitly populated so re-running the seed corrects existing corrupt
    // or outdated model records rather than silently leaving invalid metadata in place.
    await prisma.visionModel.upsert({
      where: { commodity_version: { commodity: vm.commodity, version: '1.0.0' } },
      update: {
        fileUrl: vm.fileUrl,
        sha256: vm.sha256,
        bytes: vm.bytes,
        inputSize: vm.inputSize,
        inputDtype: 'float32',
        quantization: 'FLOAT16',
        labels: vm.labels,
        confidenceThreshold: 0.7,
        healthyConfidenceThreshold: vm.healthyConfidenceThreshold,
        fieldTestAccuracy: null,
        note: vm.note,
        rolloutPercent: 100,
        releasedAt: new Date('2026-08-14T00:00:00Z'),
      },
      create: modelData,
    });
  }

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
      `vision models (CABAI, TERONG, PADI v1.0.0) + badges.`,
  );
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
