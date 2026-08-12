import { Module } from '@nestjs/common';
import { GamificationModule } from '../gamification/gamification.module';
import { LearningController } from './learning.controller';
import { LearningService } from './learning.service';
import { AssessmentService } from './assessment.service';

@Module({
  imports: [GamificationModule],
  controllers: [LearningController],
  providers: [LearningService, AssessmentService],
})
export class LearningModule {}
