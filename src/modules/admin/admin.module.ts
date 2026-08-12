import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminContentService } from './admin-content.service';
import { AdminModerationService } from './admin-moderation.service';
import { AdminVisionService } from './admin-vision.service';
import { AdminRagService } from './admin-rag.service';
import { AdminLlmService } from './admin-llm.service';
import { AdminMetricsService } from './admin-metrics.service';

@Module({
  controllers: [AdminController],
  providers: [
    AdminContentService,
    AdminModerationService,
    AdminVisionService,
    AdminRagService,
    AdminLlmService,
    AdminMetricsService,
  ],
})
export class AdminModule {}
