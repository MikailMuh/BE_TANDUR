import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Commodity } from '@prisma/client';
import { RATE_LIMITS } from '../../common/constants/rate-limits';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { QuestionsService } from './questions.service';
import { RepliesService } from './replies.service';
import { EngagementService } from './engagement.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { CreateReplyDto } from './dto/create-reply.dto';
import { VoteDto } from './dto/vote.dto';
import { ReportContentDto } from './dto/report-content.dto';
import { SimilarQuestionsDto } from './dto/similar-questions.dto';

@ApiTags('community')
@Controller('community')
export class CommunityController {
  constructor(
    private readonly questions: QuestionsService,
    private readonly replies: RepliesService,
    private readonly engagement: EngagementService,
  ) {}

  // Static/prefix-specific routes first, then `questions/:id*` — same
  // shadowing hazard as DiscussionsController.
  @Get('questions')
  @ApiQuery({ name: 'commodity', enum: Commodity, required: false })
  // `sort` is a TS string-union, not a Prisma enum, so its values are spelled
  // out here -- keep in sync with the union on the parameter below.
  @ApiQuery({ name: 'sort', enum: ['NEWEST', 'TOP', 'ACTIVE', 'UNANSWERED'], required: false })
  list(
    @Query('commodity') commodity?: Commodity,
    @Query('sort') sort?: 'NEWEST' | 'TOP' | 'ACTIVE' | 'UNANSWERED',
    @Query('district') district?: string,
    @Query('tag') tag?: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.questions.list({ commodity, sort, district, tag, limit, cursor });
  }

  @Get('search')
  @ApiQuery({ name: 'commodity', enum: Commodity, required: false })
  search(
    @Query('q') q: string,
    @Query('commodity') commodity?: Commodity,
    @Query('limit') limit?: string,
  ) {
    return this.questions.search(q ?? '', commodity, limit);
  }

  @Post('questions/similar')
  similar(@Body() dto: SimilarQuestionsDto) {
    return this.questions.findSimilar(dto);
  }

  @Post('questions')
  @Throttle({ default: RATE_LIMITS.CREATE_QUESTION }) // Lampiran B: 5 per jam per pengguna
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateQuestionDto) {
    return this.questions.create(user.userId, dto);
  }

  @Get('tags')
  @ApiQuery({ name: 'commodity', enum: Commodity, required: false })
  tags(@Query('commodity') commodity?: Commodity) {
    return this.questions.getTags(commodity);
  }

  @Get('users/:id')
  userProfile(@Param('id') id: string) {
    return this.engagement.getPublicProfile(id);
  }

  @Get('replies/:id/children')
  loadMoreChildren(
    @Param('id') id: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    return this.replies.loadMoreChildren(id, limit, cursor);
  }

  @Post('replies/:id/vote')
  @Throttle({ default: RATE_LIMITS.VOTE }) // Lampiran B: 100 per jam per pengguna
  voteReply(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @Body() dto: VoteDto) {
    return this.engagement.voteReply(user.userId, id, dto.value);
  }

  @Post('replies/:id/best')
  markBest(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.replies.markBest(user.userId, id);
  }

  @Delete('replies/:id/best')
  unmarkBest(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.replies.unmarkBest(user.userId, id);
  }

  @Delete('replies/:id')
  removeReply(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.replies.remove(user.userId, id);
  }

  @Post('reports')
  report(@CurrentUser() user: AuthenticatedUser, @Body() dto: ReportContentDto) {
    return this.engagement.report(user.userId, dto);
  }

  @Get('questions/:id')
  getOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.questions.getOne(user.userId, id);
  }

  @Patch('questions/:id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateQuestionDto,
  ) {
    return this.questions.update(user.userId, id, dto);
  }

  @Delete('questions/:id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.questions.remove(user.userId, id);
  }

  @Post('questions/:id/vote')
  @Throttle({ default: RATE_LIMITS.VOTE }) // Lampiran B: 100 per jam per pengguna
  voteQuestion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: VoteDto,
  ) {
    return this.engagement.voteQuestion(user.userId, id, dto.value);
  }

  @Get('questions/:id/replies')
  @ApiQuery({ name: 'sort', enum: ['TOP', 'NEWEST'], required: false })
  listReplies(@Param('id') id: string, @Query('sort') sort?: 'TOP' | 'NEWEST') {
    return this.replies.list(id, sort);
  }

  @Post('questions/:id/replies')
  @Throttle({ default: RATE_LIMITS.CREATE_REPLY }) // Lampiran B: 20 per jam per pengguna
  createReply(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CreateReplyDto,
  ) {
    return this.replies.create(user.userId, id, dto);
  }
}
