import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  Commodity,
  ContentStatus,
  ContentType,
  ReportStatus,
  Role,
  ScanFlagStatus,
} from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { AdminContentService } from './admin-content.service';
import { AdminModerationService } from './admin-moderation.service';
import { AdminVisionService } from './admin-vision.service';
import { AdminRagService } from './admin-rag.service';
import { AdminLlmService } from './admin-llm.service';
import { AdminMetricsService } from './admin-metrics.service';
import { PublishContentDto } from './dto/publish-content.dto';
import { ResolveReportDto } from './dto/resolve-report.dto';
import { ResolveScanFlagDto } from './dto/resolve-scan-flag.dto';
import { PublishModelDto } from './dto/publish-model.dto';
import { AddRagDocumentDto } from './dto/add-rag-document.dto';
import { UpdateLlmProviderDto } from './dto/update-llm-provider.dto';

@ApiTags('admin')
@Controller('admin')
@Roles(Role.ADMIN)
export class AdminController {
  constructor(
    private readonly content: AdminContentService,
    private readonly moderation: AdminModerationService,
    private readonly vision: AdminVisionService,
    private readonly rag: AdminRagService,
    private readonly llm: AdminLlmService,
    private readonly metrics: AdminMetricsService,
  ) {}

  @Get('content')
  @ApiQuery({ name: 'status', enum: ContentStatus, required: false })
  @ApiQuery({ name: 'type', enum: ContentType, required: false })
  contentQueue(@Query('status') status?: ContentStatus, @Query('type') type?: ContentType) {
    return this.content.getQueue(status, type);
  }

  @Post('content/:id/publish')
  publishContent(@Param('id') id: string, @Body() dto: PublishContentDto) {
    return this.content.publish(id, dto);
  }

  @Get('reports')
  @ApiQuery({ name: 'status', enum: ReportStatus, required: false })
  reportsQueue(@Query('status') status?: ReportStatus) {
    return this.moderation.getReportsQueue(status);
  }

  @Post('reports/:id/resolve')
  resolveReport(@Param('id') id: string, @Body() dto: ResolveReportDto) {
    return this.moderation.resolveReport(id, dto);
  }

  @Get('scan-flags')
  @ApiQuery({ name: 'status', enum: ScanFlagStatus, required: false })
  @ApiQuery({ name: 'commodity', enum: Commodity, required: false })
  scanFlagsQueue(
    @Query('status') status?: ScanFlagStatus,
    @Query('commodity') commodity?: Commodity,
  ) {
    return this.moderation.getScanFlagsQueue(status, commodity);
  }

  @Post('scan-flags/:id/resolve')
  resolveScanFlag(@Param('id') id: string, @Body() dto: ResolveScanFlagDto) {
    return this.moderation.resolveScanFlag(id, dto);
  }

  @Get('vision/metrics')
  @ApiQuery({ name: 'commodity', enum: Commodity })
  visionMetrics(
    @Query('commodity') commodity: Commodity,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.vision.getMetrics(commodity, from, to);
  }

  @Post('vision/model')
  publishModel(@Body() dto: PublishModelDto) {
    return this.vision.publishModel(dto);
  }

  @Get('rag/documents')
  @ApiQuery({ name: 'commodity', enum: Commodity, required: false })
  ragDocuments(@Query('commodity') commodity?: Commodity) {
    return this.rag.list(commodity);
  }

  @Post('rag/documents')
  addRagDocument(@Body() dto: AddRagDocumentDto) {
    return this.rag.add(dto);
  }

  @Delete('rag/documents/:id')
  removeRagDocument(@Param('id') id: string) {
    return this.rag.remove(id);
  }

  @Get('llm/usage')
  llmUsage(@Query('from') from?: string, @Query('to') to?: string) {
    return this.llm.getUsage(from, to);
  }

  @Patch('llm/providers/:id')
  updateLlmProvider(@Param('id') id: string, @Body() dto: UpdateLlmProviderDto) {
    return this.llm.updateProvider(id, dto);
  }

  @Get('metrics')
  platformMetrics(@Query('from') from?: string, @Query('to') to?: string) {
    return this.metrics.getPlatformMetrics(from, to);
  }
}
