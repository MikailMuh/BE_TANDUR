import { ApiProperty } from '@nestjs/swagger';
import { Commodity } from '@prisma/client';
import { IsEnum, IsString } from 'class-validator';

export class ClassifyDto {
  @ApiProperty({ enum: Commodity })
  @IsEnum(Commodity)
  commodity!: Commodity;

  @ApiProperty({ example: 'https://cdn.tandur.id/scan/abc.webp' })
  @IsString()
  imageUrl!: string;
}
