import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class SignInDto {
  @ApiProperty({ example: 'reza@mail.com' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email!: string;

  @ApiProperty({ example: 'RahasiaKuat123' })
  @IsString()
  @MinLength(1, { message: 'Password wajib diisi.' })
  password!: string;
}
