import { Module } from '@nestjs/common';
import { GamificationModule } from '../gamification/gamification.module';
import { PlantsModule } from '../plants/plants.module';
import { ScansController } from './scans.controller';
import { ScansService } from './scans.service';

@Module({
  imports: [GamificationModule, PlantsModule],
  controllers: [ScansController],
  providers: [ScansService],
})
export class ScansModule {}
