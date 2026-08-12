import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class CompleteLessonDto {
  @ApiProperty({ required: false, example: 93 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  watchedPercent?: number;

  @ApiProperty({ required: false, example: 180 })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationSeconds?: number;
}
