import { Module } from '@nestjs/common';
import { GamificationModule } from '../gamification/gamification.module';
import { CommunityController } from './community.controller';
import { QuestionsService } from './questions.service';
import { RepliesService } from './replies.service';
import { EngagementService } from './engagement.service';

@Module({
  imports: [GamificationModule],
  controllers: [CommunityController],
  providers: [QuestionsService, RepliesService, EngagementService],
})
export class CommunityModule {}
