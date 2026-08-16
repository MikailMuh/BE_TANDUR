import { ApiProperty } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class PublishModelDto {
  @ApiProperty({ enum: Commodity })
  @IsEnum(Commodity)
  commodity!: Commodity;

  @ApiProperty({ example: '1.4.0' })
  @IsString()
  version!: string;

  @ApiProperty({ example: 'https://cdn.tandur.id/ml/cabai_v140_fp16.tflite' })
  @IsString()
  fileUrl!: string;

  @ApiProperty({ example: '7a1b...' })
  @IsString()
  sha256!: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  labels!: string[];

  @ApiProperty({ required: false, example: 0.7 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  confidenceThreshold?: number;

  @ApiProperty({ required: false, example: 0.85, description: 'Ambang khusus vonis SEHAT (v3.1).' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  healthyConfidenceThreshold?: number;

  @ApiProperty({ required: false, example: 'float32' })
  @IsOptional()
  @IsString()
  inputDtype?: string;

  @ApiProperty({ required: false, example: 0.83 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  fieldTestAccuracy?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({ required: false, example: 5980000 })
  @IsOptional()
  @IsInt()
  bytes?: number;
}
