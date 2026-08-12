import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class SaveVideoPositionDto {
  @ApiProperty({ example: 48 })
  @IsInt()
  @Min(0)
  positionSeconds!: number;
}
