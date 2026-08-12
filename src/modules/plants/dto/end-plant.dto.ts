import { ApiProperty } from '@nestjs/swagger';
import { PlantStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class EndPlantDto {
  @ApiProperty({ enum: PlantStatus, example: 'HARVESTED' })
  @IsEnum(PlantStatus)
  status!: PlantStatus;

  @ApiProperty({ required: false, example: 'Panen 3,2 kg total' })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({ example: '2026-09-28' })
  @IsDateString()
  endedAt!: string;
}
