import { ApiProperty } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import { ArrayMaxSize, IsArray, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateQuestionDto {
  @ApiProperty({ example: 'Daun cabai keriting tapi tidak ada kutunya, kenapa?' })
  @IsString()
  @MinLength(10, { message: 'Judul minimal 10 karakter.' })
  title!: string;

  @ApiProperty({ example: 'Cabai saya HST 30, daun mudanya keriting ke atas.' })
  @IsString()
  @MinLength(1)
  body!: string;

  @ApiProperty({ enum: Commodity })
  @IsEnum(Commodity)
  commodity!: Commodity;

  @ApiProperty({ required: false, type: [String], example: ['hama', 'daun'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3, { message: 'Maksimal 3 label.' })
  tags?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4, { message: 'Maksimal 4 foto.' })
  photos?: string[];

  @ApiProperty({ required: false, example: 'uuid' })
  @IsOptional()
  @IsString()
  fromScanId?: string;
}
