import { ApiProperty } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import { ArrayMinSize, IsArray, IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

export class CompleteOnboardingDto {
  @ApiProperty({ enum: Commodity, isArray: true, example: ['CABAI', 'TERONG'] })
  @IsArray()
  @ArrayMinSize(1, { message: 'Pilih minimal satu komoditas.' })
  @IsEnum(Commodity, { each: true, message: 'Komoditas tidak dikenal.' })
  commodities!: Commodity[];

  @ApiProperty({ example: false })
  @IsBoolean()
  hasFarmed!: boolean;

  @ApiProperty({ required: false, example: 'Grobogan' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty({ required: false, example: 'Jawa Tengah' })
  @IsOptional()
  @IsString()
  province?: string;
}
