import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

class PredictionDto {
  @ApiProperty({ example: 'VIRUS_KUNING_KERITING' })
  @IsString()
  label!: string;

  @ApiProperty({ example: 0.72 })
  @Min(0)
  @Max(1)
  confidence!: number;
}

export class SaveScanDto {
  @ApiProperty({ example: 'uuid' })
  @IsString()
  plantId!: string;

  @ApiProperty({ example: 'https://cdn.tandur.id/scan/abc.webp' })
  @IsString()
  imageUrl!: string;

  @ApiProperty({ required: false, example: '1.3.0' })
  @IsOptional()
  @IsString()
  modelVersion?: string;

  @ApiProperty({ required: false, example: 840 })
  @IsOptional()
  @IsInt()
  inferenceMs?: number;

  @ApiProperty({ type: [PredictionDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'Minimal satu prediksi wajib dikirim.' })
  @ValidateNested({ each: true })
  @Type(() => PredictionDto)
  predictions!: PredictionDto[];

  @ApiProperty({ example: '2026-08-11T06:12:00Z' })
  @IsDateString()
  capturedAt!: string;
}
