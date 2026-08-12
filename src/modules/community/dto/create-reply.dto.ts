import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateReplyDto {
  @ApiProperty({ example: 'Coba cek pucuknya pakai kaca pembesar, trips ukurannya sangat kecil.' })
  @IsString()
  @MinLength(10, { message: 'Balasan minimal 10 karakter.' })
  body!: string;

  @ApiProperty({ required: false, nullable: true, example: null })
  @IsOptional()
  @IsString()
  parentId?: string | null;
}
