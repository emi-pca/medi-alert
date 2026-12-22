// Copyright (c) 2026, MediAlert

import { IsEmail, IsDefined, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object representing the parameters required to
 * initiate a password recovery flow.
 *
 * This DTO defines the validation rules applied at the transport
 * boundary when a user requests a password reset.
 *
 * Its purpose is to ensure that only well-formed and complete input
 * reaches the authentication and application layers.
 */
export class ForgotPasswordParametersDto {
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
