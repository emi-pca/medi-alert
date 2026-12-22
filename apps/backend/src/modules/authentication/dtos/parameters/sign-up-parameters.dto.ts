// Copyright (c) 2026, MediAlert

import { RoleType } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsDefined,
  IsEmail,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  Matches,
} from 'class-validator';

/**
 * Data Transfer Object representing the parameters required to
 * create a new user account.
 *
 * This DTO defines the validation rules applied at the transport
 * boundary for sign-up requests. Its purpose is to ensure that
 * only well-formed and complete data reaches the authentication
 * and application layers.
 *
 * Validation is intentionally strict to:
 * - reject malformed or incomplete requests early,
 * - enforce baseline security requirements (e.g. password strength),
 * - prevent invalid data from propagating into the system.
 */
export class SignupParametersDto {
  /**
   * The role assigned to the user at sign-up time.
   *
   * The frontend sends this depending on the registration flow
   * (patient vs paramedic).
   */
  @ApiProperty({ enum: [RoleType.PATIENT], example: RoleType.PATIENT })
  @IsDefined({ message: 'The role is required.' })
  @IsEnum(RoleType, { message: 'The role is invalid.' })
  @IsIn([RoleType.PATIENT], { message: 'Public registration is limited to PATIENT.' })
  roleType: RoleType;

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

  /**
   * The user's given (first) name.
   *
   * This field is required to complete the initial user profile
   * and may be stored or further processed by the application
   * after successful sign-up.
   */
  @ApiProperty({ example: 'Marcos' })
  @IsDefined({ message: 'The first name is required.' })
  @IsString({ message: 'The first name must be a string.' })
  @IsNotEmpty({ message: 'The first name cannot be empty.' })
  @Matches(/^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*$/u, {
    message: 'The first name contains invalid characters.',
  })
  firstName: string;

  /**
   * The user's family (last) name.
   *
   * This field is required to complete the initial user profile
   * and may be stored or further processed by the application
   * after successful sign-up.
   */
  @ApiProperty({ example: 'Patient' })
  @IsDefined({ message: 'The last name is required.' })
  @IsString({ message: 'The last name must be a string.' })
  @IsNotEmpty({ message: 'The last name cannot be empty.' })
  @Matches(/^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*$/u, {
    message: 'The last name contains invalid characters.',
  })
  lastName: string;

  /**
   * The plaintext password provided by the user.
   *
   * The password must satisfy the following requirements:
   * - at least 8 characters long,
   * - contains at least one uppercase letter,
   * - contains at least one lowercase letter,
   * - contains at least one numeric digit,
   * - contains at least one special character.
   *
   * This value is highly sensitive and must never be logged,
   * persisted, or returned in any response.
   */
  @ApiProperty({ example: 'ValidPass1!', format: 'password' })
  @IsDefined({ message: 'The password is required.' })
  @IsString({ message: 'Password must be a string.' })
  @IsNotEmpty({ message: 'Password cannot be empty.' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@!%*#+=()^?&])[A-Za-z\d$@!%*#+=()^?&]{8,}$/, {
    message:
      'Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.',
  })
  password: string;

  /**
   * The user's phone number.
   *
   * This value must be a valid phone number and is typically used
   * for account recovery, verification, or multi-factor
   * authentication flows.
   */
  @ApiProperty({ example: '+573001234567' })
  @IsDefined({ message: 'The phone number is required.' })
  @IsString({ message: 'Phone number must be a string.' })
  @IsNotEmpty({ message: 'Phone number cannot be empty.' })
  @IsPhoneNumber(undefined, { message: 'Please enter a valid phone number.' })
  phone: string;
}
