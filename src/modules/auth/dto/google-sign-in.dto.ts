import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class GoogleSignInDto {
  @ApiProperty({ example: 'ya29...' })
  @IsString()
  @MinLength(10, { message: 'Token Google tidak valid.' })
  idToken!: string;
}
