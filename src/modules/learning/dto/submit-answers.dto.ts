import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

class ExerciseAnswerItemDto {
  @ApiProperty({ example: 'uuid' })
  @IsString()
  exerciseId!: string;

  @ApiProperty({ example: 'A' })
  @IsString()
  answer!: string;
}

class QuestionAnswerItemDto {
  @ApiProperty({ example: 'uuid' })
  @IsString()
  questionId!: string;

  @ApiProperty({ example: 'A' })
  @IsString()
  answer!: string;
}

/** POST /api/learning/exercises/:lessonId/submit — field is `exerciseId` per API_DOCS.md section 3.3. */
export class SubmitExerciseDto {
  @ApiProperty({ type: [ExerciseAnswerItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'Semua soal wajib dijawab.' })
  @ValidateNested({ each: true })
  @Type(() => ExerciseAnswerItemDto)
  answers!: ExerciseAnswerItemDto[];

  @ApiProperty({ required: false, example: 92 })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationSeconds?: number;
}

/** POST /api/learning/quizzes/:id/submit — field is `questionId`. */
export class SubmitQuizDto {
  @ApiProperty({ type: [QuestionAnswerItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'Semua soal wajib dijawab.' })
  @ValidateNested({ each: true })
  @Type(() => QuestionAnswerItemDto)
  answers!: QuestionAnswerItemDto[];
}

/** POST /api/learning/final-tests/:id/submit — also field `questionId`, plus `attemptId`. */
export class SubmitFinalTestDto {
  @ApiProperty({ example: 'uuid' })
  @IsString()
  attemptId!: string;

  @ApiProperty({ type: [QuestionAnswerItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'Semua soal wajib dijawab.' })
  @ValidateNested({ each: true })
  @Type(() => QuestionAnswerItemDto)
  answers!: QuestionAnswerItemDto[];
}
