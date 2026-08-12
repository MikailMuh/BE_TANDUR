import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class LogoutDto {
  @ApiProperty({ example: 'eyJ...' })
  @IsString()
  @MinLength(10, { message: 'Token tidak valid.' })
  refreshToken!: string;
}
