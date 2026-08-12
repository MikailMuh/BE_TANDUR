import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class VoteDto {
  @ApiProperty({ enum: [1, -1, 0], example: 1 })
  @IsIn([1, -1, 0])
  value!: 1 | -1 | 0;
}
