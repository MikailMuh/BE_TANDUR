import { ApiProperty } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';

export class AddRagDocumentDto {
  @ApiProperty({ example: 'Pengendalian Antraknosa pada Cabai' })
  @IsString()
  title!: string;

  @ApiProperty({ example: 'BSIP Jawa Tengah' })
  @IsString()
  publisher!: string;

  @ApiProperty({ example: 2024 })
  @IsInt()
  year!: number;

  @ApiProperty({ example: 'https://...' })
  @IsString()
  sourceUrl!: string;

  @ApiProperty({ required: false, enum: Commodity })
  @IsOptional()
  @IsEnum(Commodity)
  commodity?: Commodity;

  @ApiProperty({ example: 'https://cdn.tandur.id/kb/antraknosa.pdf' })
  @IsString()
  fileUrl!: string;
}
