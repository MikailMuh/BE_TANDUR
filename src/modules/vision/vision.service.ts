import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Commodity } from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage/storage.service';
import { ErrorCode } from '../../common/constants/error-codes';
import { SignedUrlDto } from './dto/signed-url.dto';
import { ClassifyDto } from './dto/classify.dto';

const CLASSIFY_DAILY_QUOTA = 15; // Lampiran B does not split this from the discussion quota explicitly; mirrored here per-endpoint until product clarifies (Q2 in PRD.md section 12 territory).

@Injectable()
export class VisionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async getModelManifest(commodity: Commodity) {
    const model = await this.prisma.visionModel.findFirst({
      where: { commodity },
      orderBy: { releasedAt: 'desc' },
    });
    if (!model) {
      throw new NotFoundException({
        msg: 'Model untuk komoditas ini belum tersedia.',
        code: ErrorCode.MODEL_NOT_AVAILABLE,
      });
    }
    return {
      msg: 'Manifest model',
      data: {
        commodity: model.commodity,
        version: model.version,
        fileUrl: model.fileUrl,
        sha256: model.sha256,
        bytes: model.bytes,
        inputSize: model.inputSize,
        inputDtype: model.inputDtype,
        quantization: model.quantization,
        labels: model.labels,
        confidenceThreshold: model.confidenceThreshold,
        healthyConfidenceThreshold: model.healthyConfidenceThreshold,
        releasedAt: model.releasedAt,
      },
    };
  }

  async createSignedUploadUrl(userId: string, dto: SignedUrlDto) {
    const path = `${dto.purpose.toLowerCase()}/${userId}/${randomUUID()}`;
    const { uploadUrl } = await this.storage.createSignedUploadUrl(path);
    return {
      msg: 'URL unggah dibuat',
      data: { uploadUrl, fileUrl: this.storage.publicUrl(path), expiresIn: 3600 },
    };
  }

  /** Server-side fallback for devices that couldn't load the on-device TFLite model (API_DOCS.md section 4.2). Enqueues a ClassifyJob; a BullMQ worker (wired once Redis credentials exist -- see backend/.env.example) calls ai-service's /internal/vision/classify and writes the resulting Scan. */
  async classifyFallback(userId: string, dto: ClassifyDto) {
    const usedToday = await this.prisma.classifyJob.count({
      where: { userId, createdAt: { gte: this.startOfTodayUtc() } },
    });
    if (usedToday >= CLASSIFY_DAILY_QUOTA) {
      throw new ForbiddenException({
        msg: `Kuota harian habis (${CLASSIFY_DAILY_QUOTA}/${CLASSIFY_DAILY_QUOTA}). Coba lagi besok.`,
        code: ErrorCode.QUOTA_EXCEEDED,
      });
    }

    const job = await this.prisma.classifyJob.create({
      data: { userId, commodity: dto.commodity, imageUrl: dto.imageUrl },
    });
    // TODO(Slice 10 / infra): enqueue `job.id` onto a BullMQ queue once REDIS_URL
    // is configured; a worker process calls ai-service and updates this row.
    return { msg: 'Sedang diproses', data: { jobId: job.id, estimatedSeconds: 4 } };
  }

  private startOfTodayUtc(): Date {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    return d;
  }
}
