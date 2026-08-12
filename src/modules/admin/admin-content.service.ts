import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus, ContentType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PublishContentDto } from './dto/publish-content.dto';

@Injectable()
export class AdminContentService {
  constructor(private readonly prisma: PrismaService) {}

  /** Currently only LESSON content is authored via schema tables (Lesson.status); other ContentTypes route through ContentReview once their own admin authoring UI exists. */
  async getQueue(status?: ContentStatus, type?: ContentType) {
    if (type && type !== 'LESSON') {
      return { msg: 'Antrean konten', data: [] };
    }
    const lessons = await this.prisma.lesson.findMany({
      where: { ...(status ? { status } : {}) },
      include: { unit: { include: { level: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return {
      msg: 'Antrean konten',
      data: lessons.map((l) => ({
        contentId: l.id,
        type: 'LESSON',
        title: l.title,
        levelCode: l.unit.level.code,
        author: 'Tim Konten',
        reviewedBy: l.reviewedBy,
        status: l.status,
        createdAt: l.createdAt,
      })),
    };
  }

  async publish(contentId: string, dto: PublishContentDto) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: contentId } });
    if (!lesson) throw new NotFoundException({ msg: 'Konten tidak ditemukan.' });
    if (!dto.reviewedBy) {
      throw new BadRequestException({
        msg: 'Konten wajib ditinjau ahli agronomi sebelum diterbitkan.',
      });
    }

    const updated = await this.prisma.lesson.update({
      where: { id: contentId },
      data: {
        status: 'PUBLISHED',
        reviewedBy: dto.reviewedBy,
        reviewNote: dto.reviewNote,
        publishedAt: new Date(),
      },
    });
    return {
      msg: 'Konten diterbitkan',
      data: { contentId, status: updated.status, publishedAt: updated.publishedAt },
    };
  }
}
