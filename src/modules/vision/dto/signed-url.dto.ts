import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsString, Max, Min } from 'class-validator';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export class SignedUrlDto {
  @ApiProperty({ enum: ['SCAN', 'AVATAR', 'COMMUNITY'], example: 'SCAN' })
  @IsIn(['SCAN', 'AVATAR', 'COMMUNITY'])
  purpose!: 'SCAN' | 'AVATAR' | 'COMMUNITY';

  @ApiProperty({ example: 'image/webp' })
  @IsString()
  contentType!: string;

  @ApiProperty({ example: 186420 })
  @IsInt()
  @Min(1)
  @Max(MAX_UPLOAD_BYTES, { message: 'Ukuran file maksimal 5 MB.' })
  sizeBytes!: number;
}
