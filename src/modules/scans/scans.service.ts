import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { PlantsService } from '../plants/plants.service';
import { daysAfterPlanting } from '../plants/plant-phase.util';
import { SaveScanDto } from './dto/save-scan.dto';
import { FlagScanDto } from './dto/flag-scan.dto';
import { labelInfo } from './label-info';
import { clampLimit, toCursorPage } from '../../common/utils/pagination';

// API_DOCS_NEW.md section 4.2 (v3.1) / PRD.md 7.3.1. Asymmetric on purpose:
// misdiagnosing sick-as-healthy costs a user a full season, misdiagnosing
// healthy-as-sick only costs a re-photo, so SEHAT gets a stricter threshold.
const LOW_CONFIDENCE_THRESHOLD = 0.7;
const HEALTHY_LOW_CONFIDENCE_THRESHOLD = 0.85;
// v3.1: show every guess above 0.10 confidence, capped at three -- no longer
// "always top three" (with a 3-class model that would dump the whole label set).
const DISPLAY_CONFIDENCE_FLOOR = 0.1;
const MAX_DISPLAYED_PREDICTIONS = 3;
const SUGGESTED_PROMPTS = [
  'Ini bahaya nggak?',
  'Bisa menular ke tanaman lain?',
  'Berapa lama sampai pulih?',
];
const SCAN_DISCLAIMER = 'Ini dugaan awal dari foto, bukan pemeriksaan langsung.';
const DAILY_SCAN_SAVE_LIMIT = 30; // Lampiran B: "Simpan pindai: 30 per hari per pengguna"

@Injectable()
export class ScansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamification: GamificationService,
    private readonly plants: PlantsService,
  ) {}

  async saveScan(userId: string, dto: SaveScanDto) {
    const plant = await this.plants.findOneOrThrow(userId, dto.plantId);
    await this.assertUnderDailySaveLimit(userId);
    const sorted = [...dto.predictions]
      .sort((a, b) => b.confidence - a.confidence)
      .map((p) => ({ label: p.label, confidence: p.confidence }));
    const top = sorted[0];
    const threshold =
      top.label === 'SEHAT' ? HEALTHY_LOW_CONFIDENCE_THRESHOLD : LOW_CONFIDENCE_THRESHOLD;
    const status = top.confidence < threshold ? 'LOW_CONFIDENCE' : 'DONE';

    const scan = await this.prisma.scan.create({
      data: {
        plantId: dto.plantId,
        userId,
        imageUrl: dto.imageUrl,
        modelVersion: dto.modelVersion,
        inferenceMs: dto.inferenceMs,
        status,
        predictions: sorted,
        capturedAt: new Date(dto.capturedAt),
      },
    });

    const dap = daysAfterPlanting(plant.plantedAt, scan.capturedAt);
    await this.awardFirstDailyScanXp(userId);

    if (status === 'LOW_CONFIDENCE') {
      return {
        msg: 'Keyakinan rendah',
        data: {
          scanId: scan.id,
          status,
          primary: null,
          guidance: {
            title: 'Fotonya belum cukup jelas',
            tips: [
              'Satu helai daun saja',
              'Latar polos, misalnya kertas',
              'Cahaya dari samping, jangan melawan matahari',
            ],
          },
          canDiscuss: true,
        },
      };
    }

    const info = labelInfo(top.label);
    // v3.1: every guess above 0.10 confidence, max three total (primary + alternatives).
    const displayed = sorted
      .filter((p) => p.confidence > DISPLAY_CONFIDENCE_FLOOR)
      .slice(0, MAX_DISPLAYED_PREDICTIONS);
    return {
      msg: 'Hasil tersimpan',
      data: {
        scanId: scan.id,
        status,
        plantId: dto.plantId,
        daysAfterPlanting: dap,
        primary: {
          label: top.label,
          displayName: info.displayName,
          alias: info.alias,
          confidence: top.confidence,
          summary: info.summary,
        },
        alternatives: displayed.slice(1).map((p) => ({
          label: p.label,
          displayName: labelInfo(p.label).displayName,
          confidence: p.confidence,
        })),
        canDiscuss: true,
        suggestedPrompts: SUGGESTED_PROMPTS,
        disclaimer: SCAN_DISCLAIMER,
      },
    };
  }

  async getScan(userId: string, scanId: string) {
    const scan = await this.prisma.scan.findFirst({
      where: { id: scanId, userId },
      include: { plant: true, discussion: true },
    });
    if (!scan) throw new NotFoundException({ msg: 'Pindai tidak ditemukan.' });

    const predictions = scan.predictions as { label: string; confidence: number }[];
    const dap = daysAfterPlanting(scan.plant.plantedAt, scan.capturedAt);
    return {
      msg: 'Hasil pindai',
      data: {
        scanId: scan.id,
        plantId: scan.plantId,
        plantNickname: scan.plant.nickname,
        imageUrl: scan.imageUrl,
        daysAfterPlanting: dap,
        status: scan.status,
        primary: predictions[0]
          ? { label: predictions[0].label, confidence: predictions[0].confidence }
          : null,
        alternatives: predictions.slice(1),
        hasDiscussion: !!scan.discussion,
        discussionId: scan.discussion?.id ?? null,
        createdAt: scan.createdAt,
      },
    };
  }

  async getTimeline(userId: string, plantId: string, limit?: string, cursor?: string) {
    const plant = await this.plants.findOneOrThrow(userId, plantId);
    const take = clampLimit(limit);
    const rows = await this.prisma.scan.findMany({
      where: { plantId, ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}) },
      orderBy: { createdAt: 'desc' },
      take: take + 1,
    });

    const page = toCursorPage(rows, take, 'createdAt');
    const items = this.withRepeatedFlags(page.items, plant.plantedAt);
    return { msg: 'Linimasa', data: { plantId, items, nextCursor: page.nextCursor } };
  }

  async flagScan(userId: string, scanId: string, dto: FlagScanDto) {
    const scan = await this.prisma.scan.findFirst({ where: { id: scanId, userId } });
    if (!scan) throw new NotFoundException({ msg: 'Pindai tidak ditemukan.' });

    const existing = await this.prisma.scanFlag.findUnique({ where: { scanId } });
    if (existing) {
      throw new ForbiddenException({ msg: 'Kamu sudah menandai pindai ini.' });
    }

    const flag = await this.prisma.scanFlag.create({
      data: { scanId, userId, reason: dto.reason, userGuess: dto.userGuess, note: dto.note },
    });
    return {
      msg: 'Terima kasih. Laporan ini membantu kami memperbaiki model.',
      data: { flagId: flag.id },
    };
  }

  async deleteScan(userId: string, scanId: string) {
    const scan = await this.prisma.scan.findFirst({ where: { id: scanId, userId } });
    if (!scan) throw new NotFoundException({ msg: 'Pindai tidak ditemukan.' });
    await this.prisma.scan.delete({ where: { id: scanId } });
    return { msg: 'Pindai dihapus.' };
  }

  private async assertUnderDailySaveLimit(userId: string) {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const countToday = await this.prisma.scan.count({
      where: { userId, createdAt: { gte: startOfDay } },
    });
    if (countToday >= DAILY_SCAN_SAVE_LIMIT) {
      throw new ForbiddenException({
        msg: `Batas ${DAILY_SCAN_SAVE_LIMIT} pindai per hari sudah tercapai. Coba lagi besok.`,
      });
    }
  }

  private async awardFirstDailyScanXp(userId: string) {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const countToday = await this.prisma.scan.count({
      where: { userId, createdAt: { gte: startOfDay } },
    });
    if (countToday <= 1) {
      await this.gamification.awardXp(userId, 5, 'FIRST_DAILY_SCAN');
    }
  }

  /** Marks each timeline item REPEATED when its label recurs elsewhere in the same fetched page — a lightweight per-page echo of PlantsService's fuller 14-day pattern detection. */
  private withRepeatedFlags<
    T extends {
      predictions: unknown;
      createdAt: Date;
      capturedAt: Date;
      imageUrl: string;
      id: string;
    },
  >(items: T[], plantedAt: Date) {
    const counts = new Map<string, number>();
    for (const item of items) {
      const label = (item.predictions as { label: string }[])[0]?.label;
      if (label) counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return items.map((item) => {
      const predictions = item.predictions as { label: string; confidence: number }[];
      const label = predictions[0]?.label;
      const info = label ? labelInfo(label) : undefined;
      return {
        scanId: item.id,
        imageUrl: item.imageUrl,
        daysAfterPlanting: daysAfterPlanting(plantedAt, item.capturedAt),
        label,
        displayName: info?.displayName,
        confidence: predictions[0]?.confidence,
        flag: label && (counts.get(label) ?? 0) >= 2 && label !== 'SEHAT' ? 'REPEATED' : null,
        createdAt: item.createdAt,
      };
    });
  }
}
