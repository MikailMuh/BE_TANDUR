import { ApiProperty } from '@nestjs/swagger';
import { ReportAction } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class ResolveReportDto {
  @ApiProperty({ enum: ReportAction })
  @IsEnum(ReportAction)
  action!: ReportAction;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  note?: string;
}
