import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class SignUpDto {
  @ApiProperty({ example: 'Reza Pratama' })
  @IsString()
  @MinLength(2, { message: 'Nama lengkap minimal 2 karakter.' })
  fullName!: string;

  @ApiProperty({ example: 'reza@mail.com' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email!: string;

  @ApiProperty({ example: 'RahasiaKuat123' })
  @IsString()
  @MinLength(8, { message: 'Password minimal 8 karakter.' })
  password!: string;
}
