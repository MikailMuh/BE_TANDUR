import { ApiProperty } from '@nestjs/swagger';
import { Platform } from '@prisma/client';
import { IsEnum, IsString, MinLength } from 'class-validator';

export class RegisterDeviceDto {
  @ApiProperty({ example: 'dXNlci1...' })
  @IsString()
  @MinLength(10, { message: 'Token FCM tidak valid.' })
  fcmToken!: string;

  @ApiProperty({ enum: Platform, example: 'ANDROID' })
  @IsEnum(Platform)
  platform!: Platform;
}
