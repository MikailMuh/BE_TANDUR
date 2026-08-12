import { ApiProperty } from '@nestjs/swagger';
import { Commodity, UnitType } from '@prisma/client';
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreatePlantDto {
  @ApiProperty({ enum: Commodity })
  @IsEnum(Commodity)
  commodity!: Commodity;

  @ApiProperty({ example: 'Cabai Depan Rumah' })
  @IsString()
  @MinLength(1)
  nickname!: string;

  @ApiProperty({ example: 30 })
  @IsInt()
  @Min(1, { message: 'Jumlah minimal 1.' })
  unitCount!: number;

  @ApiProperty({ enum: UnitType })
  @IsEnum(UnitType)
  unitType!: UnitType;

  @ApiProperty({ example: '2026-06-30' })
  @IsDateString({}, { message: 'Tanggal tanam tidak boleh di masa depan.' })
  plantedAt!: string;

  @ApiProperty({ required: false, example: 'Rawit Setan' })
  @IsOptional()
  @IsString()
  variety?: string;
}
