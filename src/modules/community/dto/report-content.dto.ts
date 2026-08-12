import { ApiProperty } from '@nestjs/swagger';
import { ReportReason, ReportTargetType } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class ReportContentDto {
  @ApiProperty({ enum: ReportTargetType })
  @IsEnum(ReportTargetType)
  targetType!: ReportTargetType;

  @ApiProperty({ example: 'uuid' })
  @IsString()
  targetId!: string;

  @ApiProperty({ enum: ReportReason })
  @IsEnum(ReportReason)
  reason!: ReportReason;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}
