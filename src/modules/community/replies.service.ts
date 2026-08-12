import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { GamificationService } from '../gamification/gamification.service';
import { ErrorCode } from '../../common/constants/error-codes';
import { clampLimit, toCursorPage } from '../../common/utils/pagination';
import { CreateReplyDto } from './dto/create-reply.dto';

const MAX_DEPTH = 2; // three levels total: 0, 1, 2 (PRD.md US-13 "maksimal tiga tingkat")
const CHILDREN_PREVIEW_SIZE = 5;

@Injectable()
export class RepliesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamification: GamificationService,
  ) {}

  async list(questionId: string, sort: 'TOP' | 'NEWEST' = 'TOP') {
    const question = await this.prisma.question.findFirst({
      where: { id: questionId, deletedAt: null },
    });
    if (!question) throw new NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });

    const orderBy = sort === 'NEWEST' ? { createdAt: 'desc' as const } : { score: 'desc' as const };
    const [bestAnswer, topLevel] = await Promise.all([
      question.bestAnswerId
        ? this.prisma.reply.findUnique({
            where: { id: question.bestAnswerId },
            include: { author: true },
          })
        : Promise.resolve(null),
      this.prisma.reply.findMany({
        where: {
          questionId,
          parentId: null,
          deletedAt: null,
          id: { not: question.bestAnswerId ?? undefined },
        },
        orderBy,
        include: { author: true },
      }),
    ]);

    const items = await Promise.all(topLevel.map((r) => this.toNodeWithChildren(r)));

    return {
      msg: 'Balasan',
      data: {
        bestAnswer: bestAnswer ? this.toReplyDto(bestAnswer, 0) : null,
        items,
      },
    };
  }

  async loadMoreChildren(parentId: string, limit?: string, cursor?: string) {
    const parent = await this.prisma.reply.findUnique({ where: { id: parentId } });
    if (!parent) throw new NotFoundException({ msg: 'Balasan tidak ditemukan.' });

    const take = clampLimit(limit);
    const rows = await this.prisma.reply.findMany({
      where: {
        parentId,
        deletedAt: null,
        ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}),
      },
      orderBy: { createdAt: 'asc' },
      take: take + 1,
      include: { author: true },
    });
    const page = toCursorPage(rows, take, 'createdAt');
    return {
      msg: 'Balasan lanjutan',
      data: {
        items: page.items.map((r) => this.toReplyDto(r, parent.depth + 1)),
        nextCursor: page.nextCursor,
      },
    };
  }

  async create(userId: string, questionId: string, dto: CreateReplyDto) {
    const question = await this.prisma.question.findFirst({
      where: { id: questionId, deletedAt: null },
    });
    if (!question) throw new NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });

    let depth = 0;
    if (dto.parentId) {
      const parent = await this.prisma.reply.findUnique({ where: { id: dto.parentId } });
      if (!parent) throw new NotFoundException({ msg: 'Balasan induk tidak ditemukan.' });
      if (parent.depth >= MAX_DEPTH) {
        throw new BadRequestException({
          msg: { parentId: ['Balasan sudah mencapai kedalaman maksimal.'] },
          code: ErrorCode.DEPTH_LIMIT_REACHED,
        });
      }
      depth = parent.depth + 1;
    }

    const reply = await this.prisma.reply.create({
      data: { questionId, parentId: dto.parentId ?? null, authorId: userId, body: dto.body, depth },
    });
    await this.prisma.question.update({
      where: { id: questionId },
      data: { replyCount: { increment: 1 } },
    });
    const xp = await this.gamification.awardXp(userId, 10, 'REPLY_POSTED', 'REPLY', reply.id);
    void xp;

    return {
      msg: 'Balasan terkirim',
      data: { replyId: reply.id, depth: reply.depth, xpEarned: 10 },
    };
  }

  async markBest(userId: string, replyId: string) {
    const reply = await this.prisma.reply.findUnique({
      where: { id: replyId },
      include: { question: true },
    });
    if (!reply) throw new NotFoundException({ msg: 'Balasan tidak ditemukan.' });
    if (reply.question.authorId !== userId) {
      throw new ForbiddenException({ msg: 'Hanya penanya yang bisa menandai jawaban terbaik.' });
    }

    await this.prisma.question.update({
      where: { id: reply.questionId },
      data: { bestAnswerId: replyId, hasBestAnswer: true },
    });
    await this.gamification.awardXp(reply.authorId, 25, 'BEST_ANSWER_RECEIVED', 'REPLY', replyId);
    await this.prisma.user.update({
      where: { id: reply.authorId },
      data: { reputation: { increment: 15 } },
    });

    return {
      msg: 'Ditandai sebagai jawaban terbaik',
      data: { replyId, questionResolved: true, authorXpEarned: 25, authorReputationEarned: 15 },
    };
  }

  async unmarkBest(userId: string, replyId: string) {
    const reply = await this.prisma.reply.findUnique({
      where: { id: replyId },
      include: { question: true },
    });
    if (!reply) throw new NotFoundException({ msg: 'Balasan tidak ditemukan.' });
    if (reply.question.bestAnswerId !== replyId) {
      throw new BadRequestException({ msg: 'Balasan ini bukan jawaban terbaik.' });
    }
    if (reply.question.authorId !== userId) {
      throw new ForbiddenException({
        msg: 'Hanya penanya yang bisa melepas tanda jawaban terbaik.',
      });
    }
    await this.prisma.question.update({
      where: { id: reply.questionId },
      data: { bestAnswerId: null, hasBestAnswer: false },
    });
    return { msg: 'Tanda jawaban terbaik dilepas.' };
  }

  async remove(userId: string, replyId: string) {
    const reply = await this.prisma.reply.findUnique({ where: { id: replyId } });
    if (!reply || reply.deletedAt) throw new NotFoundException({ msg: 'Balasan tidak ditemukan.' });
    if (reply.authorId !== userId) throw new ForbiddenException({ msg: 'Akses ditolak.' });

    const childCount = await this.prisma.reply.count({
      where: { parentId: replyId, deletedAt: null },
    });
    if (childCount > 0) {
      throw new ForbiddenException({
        msg: 'Tidak bisa menghapus balasan yang punya balasan lanjutan.',
      });
    }

    await this.prisma.$transaction([
      this.prisma.reply.update({ where: { id: replyId }, data: { deletedAt: new Date() } }),
      this.prisma.question.update({
        where: { id: reply.questionId },
        data: { replyCount: { decrement: 1 } },
      }),
    ]);
    return { msg: 'Balasan dihapus.' };
  }

  private async toNodeWithChildren(reply: {
    id: string;
    parentId: string | null;
    body: string;
    depth: number;
    score: number;
    createdAt: Date;
    author: { id: string; fullName: string; reputation: number; isVerified: boolean };
  }) {
    const [childCount, children] = await Promise.all([
      this.prisma.reply.count({ where: { parentId: reply.id, deletedAt: null } }),
      this.prisma.reply.findMany({
        where: { parentId: reply.id, deletedAt: null },
        orderBy: { score: 'desc' },
        take: CHILDREN_PREVIEW_SIZE,
        include: { author: true },
      }),
    ]);

    const childNodes = await Promise.all(
      children.map(async (child) => {
        const grandchildCount = await this.prisma.reply.count({
          where: { parentId: child.id, deletedAt: null },
        });
        return {
          ...this.toReplyDto(child, reply.depth + 1),
          childCount: grandchildCount,
          hasMoreChildren: grandchildCount > 0,
        };
      }),
    );

    return {
      ...this.toReplyDto(reply, reply.depth),
      childCount,
      children: childNodes,
    };
  }

  private toReplyDto(
    reply: {
      id: string;
      parentId: string | null;
      body: string;
      depth: number;
      score: number;
      createdAt: Date;
      author: { id: string; fullName: string; reputation: number; isVerified: boolean };
    },
    depth: number,
  ) {
    return {
      replyId: reply.id,
      parentId: reply.parentId,
      body: reply.body,
      author: {
        userId: reply.author.id,
        fullName: reply.author.fullName,
        reputation: reply.author.reputation,
        isVerified: reply.author.isVerified,
      },
      score: reply.score,
      myVote: 0,
      depth,
      createdAt: reply.createdAt,
    };
  }
}
