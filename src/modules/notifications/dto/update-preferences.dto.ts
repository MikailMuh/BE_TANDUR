import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, Max, Min } from 'class-validator';

export class UpdatePreferencesDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  scanReminder!: boolean;

  @ApiProperty({ example: 7 })
  @IsInt()
  @Min(1)
  scanReminderDays!: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  replyReceived!: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  bestAnswerMarked!: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  streakWarning!: boolean;

  @ApiProperty({ example: 19 })
  @IsInt()
  @Min(0, { message: 'Jam harus antara 0 dan 23.' })
  @Max(23, { message: 'Jam harus antara 0 dan 23.' })
  streakWarningHour!: number;
}
