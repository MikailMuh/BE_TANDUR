import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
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

  @Post('vision/classify')
  @HttpCode(202)
  classify(@CurrentUser() user: AuthenticatedUser, @Body() dto: ClassifyDto) {
    return this.vision.classifyFallback(user.userId, dto);
  }
}
