import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ReportStatus, ScanFlagStatus, Commodity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ResolveReportDto } from './dto/resolve-report.dto';
import { ResolveScanFlagDto } from './dto/resolve-scan-flag.dto';

@Injectable()
export class AdminModerationService {
  constructor(private readonly prisma: PrismaService) {}

  async getReportsQueue(status?: ReportStatus) {
    const reports = await this.prisma.report.findMany({
      where: { ...(status ? { status } : {}) },
      orderBy: { createdAt: 'desc' },
    });

    const withCounts = await Promise.all(
      reports.map(async (r) => {
        const reporterCount = await this.prisma.report.count({
          where: { targetType: r.targetType, targetId: r.targetId },
        });
        const excerpt = await this.getExcerpt(r.targetType, r.targetId);
        return {
          reportId: r.id,
          targetType: r.targetType,
          targetId: r.targetId,
          excerpt,
          reason: r.reason,
          reporterCount,
          status: r.status,
          createdAt: r.createdAt,
        };
      }),
    );
    return { msg: 'Antrean laporan', data: withCounts };
  }

  async resolveReport(reportId: string, dto: ResolveReportDto) {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException({ msg: 'Laporan tidak ditemukan.' });
    if (report.status === 'RESOLVED') {
      throw new BadRequestException({ msg: 'Laporan sudah diselesaikan.' });
    }

    if (dto.action === 'REMOVE_CONTENT') {
      await this.removeContent(report.targetType, report.targetId);
    }

    await this.prisma.report.update({
      where: { id: reportId },
      data: {
        status: 'RESOLVED',
        resolutionAction: dto.action,
        resolutionNote: dto.note,
        resolvedAt: new Date(),
      },
    });
    return {
      msg: 'Laporan diselesaikan',
      data: { reportId, action: dto.action, status: 'RESOLVED' },
    };
  }

  async getScanFlagsQueue(status?: ScanFlagStatus, commodity?: Commodity) {
    const flags = await this.prisma.scanFlag.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(commodity ? { scan: { plant: { commodity } } } : {}),
      },
      include: { scan: true },
      orderBy: { createdAt: 'desc' },
    });
    return {
      msg: 'Antrean penandaan',
      data: flags.map((f) => {
        const predictions = f.scan.predictions as { label: string; confidence: number }[];
        return {
          flagId: f.id,
          scanId: f.scanId,
          imageUrl: f.scan.imageUrl,
          modelLabel: predictions[0]?.label,
          modelConfidence: predictions[0]?.confidence,
          userGuess: f.userGuess,
          note: f.note,
          modelVersion: f.scan.modelVersion,
          createdAt: f.createdAt,
        };
      }),
    };
  }

  async resolveScanFlag(flagId: string, dto: ResolveScanFlagDto) {
    const flag = await this.prisma.scanFlag.findUnique({ where: { id: flagId } });
    if (!flag) throw new NotFoundException({ msg: 'Penandaan tidak ditemukan.' });
    if (flag.status === 'RESOLVED') {
      throw new BadRequestException({ msg: 'Penandaan sudah diselesaikan.' });
    }

    await this.prisma.scanFlag.update({
      where: { id: flagId },
      data: {
        status: 'RESOLVED',
        verdict: dto.verdict,
        correctLabel: dto.correctLabel,
        addToTrainingSet: dto.addToTrainingSet ?? false,
        resolvedAt: new Date(),
      },
    });
    return {
      msg: 'Penandaan diselesaikan',
      data: { flagId, addedToTrainingSet: dto.addToTrainingSet ?? false },
    };
  }

  private async getExcerpt(targetType: 'QUESTION' | 'REPLY', targetId: string): Promise<string> {
    if (targetType === 'QUESTION') {
      const q = await this.prisma.question.findUnique({ where: { id: targetId } });
      return q?.title ?? '';
    }
    const r = await this.prisma.reply.findUnique({ where: { id: targetId } });
    return r?.body.slice(0, 140) ?? '';
  }

  private async removeContent(targetType: 'QUESTION' | 'REPLY', targetId: string) {
    if (targetType === 'QUESTION') {
      await this.prisma.question.update({
        where: { id: targetId },
        data: { deletedAt: new Date() },
      });
    } else {
      await this.prisma.reply.update({ where: { id: targetId }, data: { deletedAt: new Date() } });
    }
  }
}
