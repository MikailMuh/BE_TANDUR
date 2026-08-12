import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, Validate } from 'class-validator';
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'passwordsMatch', async: false })
class PasswordsMatchConstraint implements ValidatorConstraintInterface {
  validate(confirmPassword: string, args: ValidationArguments) {
    const obj = args.object as ResetPasswordDto;
    return confirmPassword === obj.newPassword;
  }
  defaultMessage() {
    return 'Konfirmasi tidak cocok.';
  }
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'abc123' })
  @IsString()
  @MinLength(1, { message: 'Tautan tidak valid atau kedaluwarsa.' })
  token!: string;

  @ApiProperty({ example: 'BaruKuat123' })
  @IsString()
  @MinLength(8, { message: 'Password minimal 8 karakter.' })
  newPassword!: string;

  @ApiProperty({ example: 'BaruKuat123' })
  @IsString()
  @Validate(PasswordsMatchConstraint)
  confirmPassword!: string;
}
