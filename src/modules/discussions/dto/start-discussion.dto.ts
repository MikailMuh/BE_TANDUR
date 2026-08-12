import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class StartDiscussionDto {
  @ApiProperty({ example: 'uuid' })
  @IsString()
  scanId!: string;
}
