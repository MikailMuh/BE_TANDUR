import { ApiProperty } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import { IsArray, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @ApiProperty({ required: false, example: 'Reza Pratama' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  fullName?: string;

  @ApiProperty({ required: false, example: 'Grobogan' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiProperty({ required: false, enum: Commodity, isArray: true })
  @IsOptional()
  @IsArray()
  @IsEnum(Commodity, { each: true, message: 'Komoditas tidak dikenal.' })
  commodities?: Commodity[];
}
