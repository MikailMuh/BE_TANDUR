import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminMetricsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPlatformMetrics(from?: string, to?: string) {
    const range = {
      ...(from ? { gte: new Date(from) } : {}),
      ...(to ? { lte: new Date(to) } : {}),
    };
    const hasRange = !!(from || to);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      newUsers,
      dau,
      mau,
      lessonsCompleted,
      levelsCompleted,
      avgStreak,
      totalLevels,
      totalScans,
      activePlants,
      discussions,
      questions,
      replies,
      bestAnswerCount,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({
        where: hasRange ? { createdAt: range } : { createdAt: { gte: monthAgo } },
      }),
      this.prisma.gamificationProfile.count({ where: { lastActivityDate: { gte: dayAgo } } }),
      this.prisma.gamificationProfile.count({ where: { lastActivityDate: { gte: monthAgo } } }),
      this.prisma.lessonProgress.count({
        where: { status: 'COMPLETED', ...(hasRange ? { completedAt: range } : {}) },
      }),
      this.prisma.userLevelProgress.count({ where: { status: { in: ['COMPLETED', 'PERFECT'] } } }),
      this.prisma.gamificationProfile.aggregate({ _avg: { streakDays: true } }),
      this.prisma.level.count(),
      this.prisma.scan.count({ where: hasRange ? { createdAt: range } : {} }),
      this.prisma.plant.count({ where: { status: 'ACTIVE' } }),
      this.prisma.discussion.count(),
      this.prisma.question.count({ where: { deletedAt: null } }),
      this.prisma.reply.count({ where: { deletedAt: null } }),
      this.prisma.question.count({ where: { deletedAt: null, hasBestAnswer: true } }),
    ]);

    const usersWithActivePlants = await this.prisma.plant.groupBy({
      by: ['userId'],
      where: { status: 'ACTIVE' },
    });

    return {
      msg: 'Metrik platform',
      data: {
        users: { total: totalUsers, newThisPeriod: newUsers, dau, mau },
        learning: {
          lessonsCompleted,
          levelsCompleted,
          avgStreakDays: Math.round((avgStreak._avg.streakDays ?? 0) * 10) / 10,
          levelCompletionRate: totalLevels
            ? Math.round((levelsCompleted / totalLevels) * 100) / 100
            : 0,
        },
        scan: {
          totalScans,
          activePlants,
          scansPerActiveUser: usersWithActivePlants.length
            ? Math.round((totalScans / usersWithActivePlants.length) * 10) / 10
            : 0,
          discussionRate: totalScans ? Math.round((discussions / totalScans) * 100) / 100 : 0,
        },
        community: {
          questions,
          replies,
          // Approximated as "has a best answer at all" -- a true 24h SLA
          // measurement needs the first-reply timestamp relative to question
          // creation, which isn't tracked as a queryable field yet.
          answeredWithin24h: questions ? Math.round((bestAnswerCount / questions) * 100) / 100 : 0,
          bestAnswerRate: questions ? Math.round((bestAnswerCount / questions) * 100) / 100 : 0,
        },
      },
    };
  }
}
