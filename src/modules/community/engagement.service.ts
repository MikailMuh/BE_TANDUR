import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VoteTargetType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ErrorCode } from '../../common/constants/error-codes';
import { ReportContentDto } from './dto/report-content.dto';

@Injectable()
export class EngagementService {
  constructor(private readonly prisma: PrismaService) {}

  async voteQuestion(userId: string, questionId: string, value: 1 | -1 | 0) {
    const question = await this.prisma.question.findFirst({
      where: { id: questionId, deletedAt: null },
    });
    if (!question) throw new NotFoundException({ msg: 'Pertanyaan tidak ditemukan.' });
    if (question.authorId === userId) {
      throw new ForbiddenException({
        msg: 'Tidak bisa memberi suara pada pertanyaan sendiri.',
        code: ErrorCode.SELF_VOTE_FORBIDDEN,
      });
    }

    const score = await this.applyVote(userId, 'QUESTION', questionId, value);
    await this.prisma.question.update({ where: { id: questionId }, data: { score } });
    const vote = await this.getMyVote(userId, 'QUESTION', questionId);
    return { msg: 'Suara tersimpan', data: { questionId, score, myVote: vote } };
  }

  async voteReply(userId: string, replyId: string, value: 1 | -1 | 0) {
    const reply = await this.prisma.reply.findUnique({ where: { id: replyId } });
    if (!reply || reply.deletedAt) throw new NotFoundException({ msg: 'Balasan tidak ditemukan.' });
    if (reply.authorId === userId) {
      throw new ForbiddenException({
        msg: 'Tidak bisa memberi suara pada balasan sendiri.',
        code: ErrorCode.SELF_VOTE_FORBIDDEN,
      });
    }

    const score = await this.applyVote(userId, 'REPLY', replyId, value);
    await this.prisma.reply.update({ where: { id: replyId }, data: { score } });
    const vote = await this.getMyVote(userId, 'REPLY', replyId);
    return { msg: 'Suara tersimpan', data: { replyId, score, myVote: vote } };
  }

  async report(userId: string, dto: ReportContentDto) {
    const existing = await this.prisma.report.findUnique({
      where: {
        reporterId_targetType_targetId: {
          reporterId: userId,
          targetType: dto.targetType,
          targetId: dto.targetId,
        },
      },
    });
    if (existing) {
      throw new BadRequestException({ msg: 'Kamu sudah melaporkan konten ini.' });
    }

    const report = await this.prisma.report.create({
      data: {
        reporterId: userId,
        targetType: dto.targetType,
        targetId: dto.targetId,
        reason: dto.reason,
        note: dto.note,
      },
    });
    return { msg: 'Laporan terkirim. Tim kami akan meninjau.', data: { reportId: report.id } };
  }

  async getPublicProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException({ msg: 'Pengguna tidak ditemukan.' });

    // Question.bestAnswerId is a bare scalar (no Prisma relation to Reply), so
    // "replies of mine that became a best answer" has to go via two queries.
    const myReplyIds = await this.prisma.reply.findMany({
      where: { authorId: userId, deletedAt: null },
      select: { id: true },
    });
    const [bestAnswerCount, questionCount, replyCount] = await Promise.all([
      this.prisma.question.count({ where: { bestAnswerId: { in: myReplyIds.map((r) => r.id) } } }),
      this.prisma.question.count({ where: { authorId: userId, deletedAt: null } }),
      Promise.resolve(myReplyIds.length),
    ]);

    return {
      msg: 'Profil publik',
      data: {
        userId: user.id,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        reputation: user.reputation,
        isVerified: user.isVerified,
        verifiedNote: user.verifiedNote,
        bestAnswerCount,
        questionCount,
        replyCount,
        topCommodities: user.commodities,
        joinedAt: user.createdAt,
      },
    };
  }

  private async applyVote(
    userId: string,
    targetType: VoteTargetType,
    targetId: string,
    value: 1 | -1 | 0,
  ) {
    if (value === 0) {
      await this.prisma.vote.deleteMany({ where: { userId, targetType, targetId } });
    } else {
      await this.prisma.vote.upsert({
        where: { userId_targetType_targetId: { userId, targetType, targetId } },
        update: { value },
        create: { userId, targetType, targetId, value },
      });
    }
    const agg = await this.prisma.vote.aggregate({
      where: { targetType, targetId },
      _sum: { value: true },
    });
    return agg._sum.value ?? 0;
  }

  private async getMyVote(userId: string, targetType: VoteTargetType, targetId: string) {
    const vote = await this.prisma.vote.findUnique({
      where: { userId_targetType_targetId: { userId, targetType, targetId } },
    });
    return vote?.value ?? 0;
  }
}
