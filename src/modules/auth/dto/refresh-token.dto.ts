import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ example: 'eyJ...' })
  @IsString()
  @MinLength(10, { message: 'Refresh token tidak valid.' })
  refreshToken!: string;
}
