import { Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { clampLimit } from '../../common/utils/pagination';
import { GamificationService } from './gamification.service';

@ApiTags('gamification')
@Controller('gamification')
export class GamificationController {
  constructor(private readonly gamification: GamificationService) {}

  @Get('stats')
  getStats(@CurrentUser() user: AuthenticatedUser) {
    return this.gamification.getStats(user.userId);
  }

  @Get('xp-history')
  getXpHistory(
    @CurrentUser() user: AuthenticatedUser,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.gamification.getXpHistory(user.userId, clampLimit(limit), cursor);
  }

  @Get('badges')
  getBadges(@CurrentUser() user: AuthenticatedUser) {
    return this.gamification.getBadges(user.userId);
  }

  @Post('streak-freeze')
  @HttpCode(200)
  buyStreakFreeze(@CurrentUser() user: AuthenticatedUser) {
    return this.gamification.buyStreakFreeze(user.userId);
  }
}
