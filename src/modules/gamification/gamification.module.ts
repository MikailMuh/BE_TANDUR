import { Module } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { GamificationController } from './gamification.controller';
import { GamificationCronService } from './gamification-cron.service';

@Module({
  controllers: [GamificationController],
  providers: [GamificationService, GamificationCronService],
  exports: [GamificationService],
})
export class GamificationModule {}
