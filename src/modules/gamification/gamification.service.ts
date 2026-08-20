import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { XpReason } from '@prisma/client';
import { addDaysToWibDateString, wibDateString } from './wib-date.util';

const XP_PER_LEVEL = 250;
const LIFE_REGEN_MS = 4 * 60 * 60 * 1000; // 4 jam, PRD.md US-05
const STREAK_FREEZE_COST_XP = 200; // PRD.md US-05
const STREAK_FREEZE_MAX_STOCK = 2;
export const NO_LIVES_MESSAGE_PREFIX = 'Nyawa kamu habis. Pulih lagi dalam';

export interface AwardXpResult {
  totalXp: number;
  level: number;
  xpToNextLevel: number;
  streakDays: number;
  streakExtended: boolean;
}

export interface SpendLifeResult {
  livesRemaining: number;
  nextLifeAt: Date | null;
}

/**
 * Core XP / streak / lives mechanics, shared by the learning module (Slice 3,
 * where lessons/quizzes/final-tests trigger these) and the gamification
 * module's own read endpoints (Slice 4: stats, xp-history, badges,
 * streak-freeze purchase — same service, added surface).
 */
@Injectable()
export class GamificationService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateProfile(userId: string) {
    return this.prisma.gamificationProfile.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  async awardXp(
    userId: string,
    amount: number,
    reason: XpReason,
    referenceType?: string,
    referenceId?: string,
  ): Promise<AwardXpResult> {
    const profile = await this.getOrCreateProfile(userId);
    const today = wibDateString();
    const lastActivity = profile.lastActivityDate ? wibDateString(profile.lastActivityDate) : null;

    let streakDays = profile.streakDays;
    let streakExtended = false;
    if (lastActivity !== today) {
      const yesterday = addDaysToWibDateString(today, -1);
      // A gap of exactly one day *should* first check for an unspent streak
      // freeze before resetting (PRD.md US-05: "terpakai otomatis") — that
      // check runs once daily in GamificationCronService (Slice 4) at WIB
      // midnight, before any same-day awardXp call can race it. Here we only
      // handle the two cases that don't need the freeze: continuing an
      // already-adjacent streak, or starting fresh.
      streakDays = lastActivity === yesterday || lastActivity === null ? streakDays + 1 : 1;
      streakExtended = true;
    }

    const totalXp = profile.totalXp + amount;
    try {
      await this.prisma.$transaction([
        this.prisma.gamificationProfile.update({
          where: { userId },
          data: {
            totalXp,
            level: this.levelFromXp(totalXp),
            streakDays,
            lastActivityDate: new Date(`${today}T00:00:00Z`),
          },
        }),
        this.prisma.xpTransaction.create({
          data: { userId, amount, reason, referenceType, referenceId },
        }),
      ]);
    } catch (err) {
      // P2002 here means the unique index on (userId, reason, referenceType,
      // referenceId) rejected the row: this exact reward has already been paid.
      // It is reached only by a genuine race -- two requests for the same reward
      // landing in the same instant, both having passed the caller's own guard.
      //
      // Because the whole transaction rolls back, the profile was not touched
      // either, so returning the profile as it stands is the truth. Repeating a
      // lesson is not an error, so this must not surface as one.
      if (!this.isDuplicateXpAward(err)) throw err;
      const current = await this.getOrCreateProfile(userId);
      return {
        totalXp: current.totalXp,
        level: this.levelFromXp(current.totalXp),
        xpToNextLevel: XP_PER_LEVEL - (current.totalXp % XP_PER_LEVEL),
        streakDays: current.streakDays,
        streakExtended: false,
      };
    }

    return {
      totalXp,
      level: this.levelFromXp(totalXp),
      xpToNextLevel: XP_PER_LEVEL - (totalXp % XP_PER_LEVEL),
      streakDays,
      streakExtended,
    };
  }

  /** Throws via the caller's own NO_LIVES check — returns null livesRemaining=0 instead of throwing, so callers (quiz vs final-test) can phrase the 403 message differently. */
  async spendLife(userId: string): Promise<SpendLifeResult> {
    let profile = await this.getOrCreateProfile(userId);
    profile = await this.settleRegeneration(profile);

    if (profile.lives <= 0) {
      return { livesRemaining: 0, nextLifeAt: profile.nextLifeAt };
    }

    const lives = profile.lives - 1;
    const nextLifeAt =
      lives < profile.maxLives
        ? (profile.nextLifeAt ?? new Date(Date.now() + LIFE_REGEN_MS))
        : null;
    await this.prisma.gamificationProfile.update({
      where: { userId },
      data: { lives, nextLifeAt },
    });
    return { livesRemaining: lives, nextLifeAt };
  }

  async getStats(userId: string) {
    const profile = await this.getOrCreateProfile(userId);
    const [badgeCount, completedLevels] = await Promise.all([
      this.prisma.userBadge.count({ where: { userId, earnedAt: { not: null } } }),
      this.prisma.userLevelProgress.count({
        where: { userId, status: { in: ['COMPLETED', 'PERFECT'] } },
      }),
    ]);
    return {
      msg: 'Statistik',
      data: {
        totalXp: profile.totalXp,
        level: profile.level,
        xpToNextLevel: XP_PER_LEVEL - (profile.totalXp % XP_PER_LEVEL),
        lives: profile.lives,
        maxLives: profile.maxLives,
        nextLifeAt: profile.nextLifeAt,
        streakDays: profile.streakDays,
        streakFreezeCount: profile.streakFreezeCount,
        lastActivityDate: profile.lastActivityDate,
        badgeCount,
        completedLevels,
      },
    };
  }

  async getXpHistory(userId: string, limit: number, cursor?: string) {
    const rows = await this.prisma.xpTransaction.findMany({
      where: { userId, ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}) },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
    });
    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    return {
      msg: 'Riwayat XP',
      data: {
        items: items.map((r) => ({
          id: r.id,
          amount: r.amount,
          reason: r.reason,
          referenceType: r.referenceType,
          referenceId: r.referenceId,
          createdAt: r.createdAt,
        })),
        nextCursor: hasMore ? items[items.length - 1].createdAt.toISOString() : null,
      },
    };
  }

  async getBadges(userId: string) {
    const badges = await this.prisma.badge.findMany({ orderBy: { code: 'asc' } });
    const userBadges = await this.prisma.userBadge.findMany({ where: { userId } });
    const byBadge = new Map(userBadges.map((ub) => [ub.badgeId, ub]));
    return {
      msg: 'Lencana',
      data: badges.map((b) => {
        const ub = byBadge.get(b.id);
        return {
          badgeId: b.id,
          code: b.code,
          name: b.name,
          description: b.description,
          iconUrl: b.iconUrl,
          earnedAt: ub?.earnedAt ?? null,
          progress: ub?.progress ?? 0,
          target: b.target,
        };
      }),
    };
  }

  async buyStreakFreeze(userId: string) {
    const profile = await this.getOrCreateProfile(userId);
    if (profile.streakFreezeCount >= STREAK_FREEZE_MAX_STOCK) {
      throw new BadRequestException({
        msg: 'Pelindung Runtutan sudah maksimal, tidak bisa beli lagi.',
      });
    }
    if (profile.totalXp < STREAK_FREEZE_COST_XP) {
      throw new BadRequestException({
        msg: `XP tidak cukup. Butuh ${STREAK_FREEZE_COST_XP} XP, kamu punya ${profile.totalXp} XP.`,
      });
    }
    const updated = await this.prisma.gamificationProfile.update({
      where: { userId },
      data: { totalXp: { decrement: STREAK_FREEZE_COST_XP }, streakFreezeCount: { increment: 1 } },
    });
    return {
      msg: 'Pelindung Runtutan dibeli',
      data: {
        streakFreezeCount: updated.streakFreezeCount,
        xpSpent: STREAK_FREEZE_COST_XP,
        totalXp: updated.totalXp,
      },
    };
  }

  async getLivesAvailable(userId: string): Promise<number> {
    const profile = await this.settleRegeneration(await this.getOrCreateProfile(userId));
    return profile.lives;
  }

  /** Awards a badge by code if the user doesn't already have it. Idempotent — safe to call on every level/streak milestone check. */
  async awardBadgeIfMissing(userId: string, badgeCode: string) {
    const badge = await this.prisma.badge.findUnique({ where: { code: badgeCode } });
    if (!badge) return null;
    const existing = await this.prisma.userBadge.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });
    if (existing?.earnedAt) return badge;
    await this.prisma.userBadge.upsert({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
      update: { earnedAt: new Date() },
      create: { userId, badgeId: badge.id, earnedAt: new Date() },
    });
    return badge;
  }

  /**
   * True when an error is the unique-index violation on XpTransaction's reference
   * columns. Matched structurally rather than with `instanceof
   * PrismaClientKnownRequestError` so it keeps working across Prisma client
   * regenerations, and narrowed to this one index so an unrelated P2002
   * elsewhere is never swallowed.
   */
  private isDuplicateXpAward(err: unknown): boolean {
    if (typeof err !== 'object' || err === null) return false;
    const e = err as { code?: unknown; meta?: { target?: unknown } };
    if (e.code !== 'P2002') return false;
    const target = e.meta?.target;
    const fields = Array.isArray(target) ? target.map(String) : [String(target ?? '')];
    return fields.some((f) => f.includes('referenceId'));
  }

  private levelFromXp(totalXp: number): number {
    return Math.floor(totalXp / XP_PER_LEVEL) + 1;
  }

  private async settleRegeneration<
    T extends { lives: number; maxLives: number; nextLifeAt: Date | null; userId: string },
  >(profile: T): Promise<T> {
    if (!profile.nextLifeAt || profile.lives >= profile.maxLives) return profile;

    let lives = profile.lives;
    let nextLifeAt: Date | null = profile.nextLifeAt;
    const now = Date.now();
    while (nextLifeAt && nextLifeAt.getTime() <= now && lives < profile.maxLives) {
      lives += 1;
      nextLifeAt = lives < profile.maxLives ? new Date(nextLifeAt.getTime() + LIFE_REGEN_MS) : null;
    }

    if (lives !== profile.lives) {
      await this.prisma.gamificationProfile.update({
        where: { userId: profile.userId },
        data: { lives, nextLifeAt },
      });
    }
    return { ...profile, lives, nextLifeAt };
  }
}
