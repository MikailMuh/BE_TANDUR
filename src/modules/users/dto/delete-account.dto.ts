import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class DeleteAccountDto {
  @ApiProperty({ example: 'RahasiaKuat123' })
  @IsString()
  @MinLength(1, { message: 'Password wajib diisi.' })
  password!: string;
}
