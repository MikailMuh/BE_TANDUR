import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { addDaysToWibDateString, wibDateString } from './wib-date.util';

/**
 * Daily job (00:05 WIB = 17:05 UTC) implementing the streak-freeze
 * auto-consumption rule from PRD.md US-05: a user who missed exactly
 * yesterday (WIB) but holds an unspent Pelindung Runtutan keeps their streak,
 * spending one freeze; everyone else who missed yesterday has their streak
 * reset to 0 so today's first XP starts a fresh streak of 1 via awardXp.
 */
@Injectable()
export class GamificationCronService {
  private readonly logger = new Logger(GamificationCronService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron('5 17 * * *')
  async handleDailyStreakSettlement() {
    const today = wibDateString();
    const yesterday = addDaysToWibDateString(today, -1);
    const dayBefore = addDaysToWibDateString(today, -2);

    const missedYesterday = await this.prisma.gamificationProfile.findMany({
      where: {
        streakDays: { gt: 0 },
        lastActivityDate: { lt: new Date(`${yesterday}T00:00:00Z`) },
      },
    });

    let frozen = 0;
    let reset = 0;
    for (const profile of missedYesterday) {
      const lastActivity = profile.lastActivityDate
        ? wibDateString(profile.lastActivityDate)
        : null;
      const missedExactlyOneDay = lastActivity === dayBefore;
      if (missedExactlyOneDay && profile.streakFreezeCount > 0) {
        await this.prisma.gamificationProfile.update({
          where: { userId: profile.userId },
          data: {
            streakFreezeCount: { decrement: 1 },
            lastActivityDate: new Date(`${yesterday}T00:00:00Z`),
          },
        });
        frozen += 1;
      } else {
        await this.prisma.gamificationProfile.update({
          where: { userId: profile.userId },
          data: { streakDays: 0 },
        });
        reset += 1;
      }
    }
    this.logger.log(`Streak settlement: ${frozen} saved by freeze, ${reset} reset.`);
  }
}
