import { Body, Controller, Get, HttpCode, Param, Post, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RawResponse } from '../../common/decorators/raw-response.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { DiscussionsService } from './discussions.service';
import { StartDiscussionDto } from './dto/start-discussion.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { RateMessageDto } from './dto/rate-message.dto';

@ApiTags('discussions')
@Controller()
export class DiscussionsController {
  constructor(private readonly discussions: DiscussionsService) {}

  @Post('discussions')
  start(@CurrentUser() user: AuthenticatedUser, @Body() dto: StartDiscussionDto) {
    return this.discussions.start(user.userId, dto.scanId);
  }

  // Static path must be declared before `discussions/:id` below, or Nest/Express
  // would match "quota" as the :id param.
  @Get('discussions/quota')
  quota(@CurrentUser() user: AuthenticatedUser) {
    return this.discussions.getQuota(user.userId);
  }

  @Get('discussions/:id')
  getOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.discussions.getDiscussion(user.userId, id);
  }

  @Post('discussions/:id/messages')
  @RawResponse()
  @HttpCode(200)
  async sendMessage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: SendMessageDto,
    @Res() res: Response,
  ) {
    await this.discussions.streamMessage(res, user.userId, id, dto.content);
  }

  @Post('discussions/messages/:id/rate')
  rate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: RateMessageDto,
  ) {
    return this.discussions.rateMessage(user.userId, id, dto.helpful);
  }
}
