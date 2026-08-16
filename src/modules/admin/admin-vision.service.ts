import { BadRequestException, Injectable } from '@nestjs/common';
import { Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PublishModelDto } from './dto/publish-model.dto';

@Injectable()
export class AdminVisionService {
  constructor(private readonly prisma: PrismaService) {}

  async getMetrics(commodity: Commodity, from?: string, to?: string) {
    const model = await this.prisma.visionModel.findFirst({
      where: { commodity },
      orderBy: { releasedAt: 'desc' },
    });

    const dateFilter = {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(to) } : {}),
    };
    const scans = await this.prisma.scan.findMany({
      where: {
        plant: { commodity },
        ...(from || to ? { createdAt: dateFilter } : {}),
      },
    });

    const totalScans = scans.length;
    const lowConfidenceCount = scans.filter((s) => s.status === 'LOW_CONFIDENCE').length;
    const flaggedWrongCount = await this.prisma.scanFlag.count({
      where: { scan: { plant: { commodity } }, verdict: 'MODEL_WRONG' },
    });
    const flagCount = await this.prisma.scanFlag.count({
      where: { scan: { plant: { commodity } } },
    });

    const labelCounts = new Map<string, number>();
    let inferenceMsSum = 0;
    let inferenceMsCount = 0;
    for (const s of scans) {
      const predictions = s.predictions as { label: string }[];
      const label = predictions[0]?.label;
      if (label) labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1);
      if (s.inferenceMs) {
        inferenceMsSum += s.inferenceMs;
        inferenceMsCount += 1;
      }
    }

    return {
      msg: 'Metrik model',
      data: {
        commodity,
        modelVersion: model?.version ?? null,
        totalScans,
        lowConfidenceRate: totalScans
          ? Math.round((lowConfidenceCount / totalScans) * 100) / 100
          : 0,
        flagRate: totalScans ? Math.round((flagCount / totalScans) * 100) / 100 : 0,
        flaggedWrongCount,
        labelDistribution: [...labelCounts.entries()].map(([label, count]) => ({ label, count })),
        avgInferenceMs: inferenceMsCount ? Math.round(inferenceMsSum / inferenceMsCount) : 0,
      },
    };
  }

  async publishModel(dto: PublishModelDto) {
    // Real checksum verification requires fetching+hashing dto.fileUrl server-side
    // (needs the CDN/storage integration); flagged as a follow-up, not faked here.
    if (!dto.sha256 || dto.sha256.length < 8) {
      throw new BadRequestException({ msg: 'Checksum tidak cocok dengan berkas.' });
    }

    const model = await this.prisma.visionModel.create({
      data: {
        commodity: dto.commodity,
        version: dto.version,
        fileUrl: dto.fileUrl,
        sha256: dto.sha256,
        bytes: dto.bytes ?? 0,
        labels: dto.labels,
        confidenceThreshold: dto.confidenceThreshold ?? 0.7,
        healthyConfidenceThreshold: dto.healthyConfidenceThreshold ?? 0.85,
        inputDtype: dto.inputDtype ?? 'float32',
        fieldTestAccuracy: dto.fieldTestAccuracy,
        note: dto.note,
        rolloutPercent: 10,
      },
    });
    return {
      msg: 'Versi model diterbitkan',
      data: { version: model.version, rolloutPercent: model.rolloutPercent },
    };
  }
}
