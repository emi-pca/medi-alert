// Copyright (c) 2026, MediAlert

import { IsEmail, IsDefined, IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConfirmSignUpParametersDto {
  /**
   * The confirmation code sent to the user as part of the password
   * recovery flow.
   *
   * This code is used to validate the password reset request and is
   * typically time-bound and single-use.
   */
  @ApiProperty({ example: '123456' })
  @IsDefined({ message: 'Confirmation code is required.' })
  @IsString({ message: 'Confirmation code must be a string.' })
  @IsNotEmpty({ message: 'Confirmation code cannot be empty.' })
  @Matches(/\S/, { message: 'Confirmation code cannot contain only whitespace.' })
  confirmationCode: string;

  /**
   * The email address identifying the user account.
   *
   * This value must be a valid email format and is expected to be
   * normalized (e.g. lowercased and trimmed) before further processing.
   */
  @ApiProperty({ example: 'patient@example.com', format: 'email' })
  @IsDefined({ message: 'Email address is required.' })
  @IsString({ message: 'Email address must be a string.' })
  @IsEmail(
    {},
    {
      message: 'Please enter a valid email address.',
    },
  )
  email: string;
}
