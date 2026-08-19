import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBody, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Commodity } from '@prisma/client';
import { RATE_LIMITS } from '../../common/constants/rate-limits';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { VisionService } from './vision.service';
import { SignedUrlDto } from './dto/signed-url.dto';
import { ClassifyDto } from './dto/classify.dto';

@ApiTags('vision')
@Controller()
export class VisionController {
  constructor(private readonly vision: VisionService) {}

  @Get('vision/model')
  @ApiQuery({ name: 'commodity', enum: Commodity })
  getModel(@Query('commodity') commodity: Commodity) {
    return this.vision.getModelManifest(commodity);
  }

  @Post('uploads/signed-url')
  @Throttle({ default: RATE_LIMITS.UPLOAD }) // Lampiran B: 30 per jam per pengguna
  createSignedUrl(@CurrentUser() user: AuthenticatedUser, @Body() dto: SignedUrlDto) {
    return this.vision.createSignedUploadUrl(user.userId, dto);
  }

  // Always 503: there is no ai-service endpoint behind this and no worker to
  // run it. @HttpCode(202) went away with the job row -- see
  // VisionService.classifyFallback for why this rejects instead of enqueuing.
  @Post('vision/classify')
  @ApiBody({ type: ClassifyDto })
  @ApiResponse({ status: 503, description: 'Klasifikasi sisi server belum tersedia.' })
  classify() {
    return this.vision.classifyFallback();
  }
}
