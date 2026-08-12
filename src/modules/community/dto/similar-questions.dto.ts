import { ApiProperty } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import { IsEnum, IsString, MinLength } from 'class-validator';

export class SimilarQuestionsDto {
  @ApiProperty({ example: 'daun cabai keriting' })
  @IsString()
  @MinLength(10, { message: 'Judul minimal 10 karakter.' })
  title!: string;

  @ApiProperty({ enum: Commodity })
  @IsEnum(Commodity)
  commodity!: Commodity;
}
