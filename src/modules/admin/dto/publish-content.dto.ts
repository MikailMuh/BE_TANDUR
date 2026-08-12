import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class PublishContentDto {
  @ApiProperty({ example: 'Ir. Sukirno, PPL Grobogan' })
  @IsString()
  @MinLength(1, { message: 'Konten wajib ditinjau ahli agronomi sebelum diterbitkan.' })
  reviewedBy!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reviewNote?: string;
}
