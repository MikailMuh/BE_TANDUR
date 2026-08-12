import { ApiProperty } from '@nestjs/swagger';
import { ScanFlagReason } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class FlagScanDto {
  @ApiProperty({ enum: ScanFlagReason, example: 'WRONG_LABEL' })
  @IsEnum(ScanFlagReason)
  reason!: ScanFlagReason;

  @ApiProperty({ required: false, example: 'DEFISIENSI_K' })
  @IsOptional()
  @IsString()
  userGuess?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}
