import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { LearningService } from './learning.service';
import { AssessmentService } from './assessment.service';
import { CompleteLessonDto } from './dto/complete-lesson.dto';
import { SaveVideoPositionDto } from './dto/save-video-position.dto';
import { SubmitExerciseDto, SubmitFinalTestDto, SubmitQuizDto } from './dto/submit-answers.dto';

@ApiTags('learning')
@Controller('learning')
export class LearningController {
  constructor(
    private readonly learning: LearningService,
    private readonly assessment: AssessmentService,
  ) {}

  @Get('map')
  // TS types on @Query params aren't visible to the Swagger plugin, so enums
  // render as free-text unless declared -- easy to mistype in the UI.
  @ApiQuery({ name: 'commodity', enum: Commodity })
  getMap(@CurrentUser() user: AuthenticatedUser, @Query('commodity') commodity: Commodity) {
    return this.learning.getMap(user.userId, commodity);
  }

  @Get('levels/:id')
  getLevel(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.learning.getLevelDetail(user.userId, id);
  }

  @Get('units/:id/lessons')
  getUnitLessons(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.learning.getUnitLessons(user.userId, id);
  }

  @Get('units/:id/bundle')
  getUnitBundle(@Param('id') id: string) {
    return this.learning.getUnitBundle(id);
  }

  @Get('lessons/:id')
  getLesson(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.learning.getLesson(user.userId, id);
  }

  @Post('lessons/:id/position')
  savePosition(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: SaveVideoPositionDto,
  ) {
    return this.learning.saveVideoPosition(user.userId, id, dto.positionSeconds);
  }

  @Post('lessons/:id/complete')
  completeLesson(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CompleteLessonDto,
  ) {
    return this.learning.completeLesson(user.userId, id, dto);
  }

  @Get('exercises/:lessonId')
  getExercise(@Param('lessonId') lessonId: string) {
    return this.assessment.getExercise(lessonId);
  }

  @Post('exercises/:lessonId/submit')
  submitExercise(
    @CurrentUser() user: AuthenticatedUser,
    @Param('lessonId') lessonId: string,
    @Body() dto: SubmitExerciseDto,
  ) {
    return this.assessment.submitExercise(user.userId, lessonId, dto);
  }

  @Get('quizzes/:id')
  getQuiz(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.assessment.getUnitQuiz(user.userId, id);
  }

  @Post('quizzes/:id/submit')
  submitQuiz(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: SubmitQuizDto,
  ) {
    return this.assessment.submitUnitQuiz(user.userId, id, dto);
  }

  @Post('final-tests/:id/start')
  startFinalTest(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.assessment.startFinalTest(user.userId, id);
  }

  @Post('final-tests/:id/submit')
  submitFinalTest(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: SubmitFinalTestDto,
  ) {
    return this.assessment.submitFinalTest(user.userId, id, dto);
  }
}
