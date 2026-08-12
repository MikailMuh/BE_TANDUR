import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class RateMessageDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  helpful!: boolean;
}
