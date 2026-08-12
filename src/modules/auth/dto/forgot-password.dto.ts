import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'reza@mail.com' })
  @IsEmail({}, { message: 'Format email tidak valid.' })
  email!: string;
}
