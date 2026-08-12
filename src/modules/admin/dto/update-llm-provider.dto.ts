import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateLlmProviderDto {
  @ApiProperty({ required: false, example: 2 })
  @IsOptional()
  @IsInt()
  priorityOrder?: number;

  @ApiProperty({ required: false, example: 1000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  dailyQuota?: number;

  @ApiProperty({ required: false, example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
