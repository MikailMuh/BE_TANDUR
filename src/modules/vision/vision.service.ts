import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { Commodity } from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../common/storage/storage.service';
import { ErrorCode } from '../../common/constants/error-codes';
import { SignedUrlDto } from './dto/signed-url.dto';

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

  /**
   * Server-side fallback for devices that couldn't load the on-device TFLite
   * model (API_DOCS.md section 4.2). It is NOT available.
   *
   * ai-service exposes exactly three endpoints -- `/health`, `/internal/ping`
   * and `/internal/rag/answer` (confirmed from its openapi.json on 19 Aug 2026,
   * and API_DOCS.md bagian G states the RAG endpoint is the only one the
   * backend calls). There is no classification endpoint to forward to, and no
   * BullMQ queue is wired in this codebase either.
   *
   * So this rejects at request time instead of accepting a ClassifyJob row that
   * nothing would ever pick up. Accepting the job would return 202 and leave
   * the client polling forever for a result that cannot arrive; a 503 tells it
   * immediately to fall back to asking the user to retry on-device.
   */
  classifyFallback(): never {
    throw new ServiceUnavailableException({
      msg: 'Klasifikasi di server belum tersedia. Coba ulangi pemindaian di perangkat.',
      code: ErrorCode.VISION_FALLBACK_UNAVAILABLE,
    });
  }
}
