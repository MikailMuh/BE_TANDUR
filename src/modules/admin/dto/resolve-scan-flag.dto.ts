import { ApiProperty } from '@nestjs/swagger';
import { ScanFlagVerdict } from '@prisma/client';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

export class ResolveScanFlagDto {
  @ApiProperty({ enum: ScanFlagVerdict })
  @IsEnum(ScanFlagVerdict)
  verdict!: ScanFlagVerdict;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  correctLabel?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  addToTrainingSet?: boolean;
}
