// Copyright (c) 2026, MediAlert

import {
  IsDefined,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum LocalDocumentTypeDto {
  CC = 'CC',
  TI = 'TI',
  CE = 'CE',
  PPT = 'PPT',
}

export enum SignInRoleDto {
  PATIENT = 'patient',
  PARAMEDIC = 'paramedic',
}

/**
 * Data Transfer Object representing credentials supplied for
 * email-and-password based authentication.
 *
 * This DTO defines the validation rules required to accept user input
 * for a sign-in or sign-up operation that relies on an email address
 * and a plaintext password.
 *
 * Validation is intentionally strict to:
 * - ensure early rejection of malformed input,
 * - enforce minimum security requirements at the boundary,
 * - prevent invalid data from reaching the authentication layer.
 */
export class EmailAndPasswordCredentialDto {
  /**
   * The email address identifying the user account.
   *
   * This value must be a valid email format and is expected to be
   * normalized (e.g. lowercased and trimmed) by the application
   * before further processing.
   */
  @ApiPropertyOptional({ enum: LocalDocumentTypeDto, example: LocalDocumentTypeDto.CC })
  @IsOptional()
  @IsEnum(LocalDocumentTypeDto, { message: 'Document type is invalid.' })
  documentType: LocalDocumentTypeDto;

  @ApiPropertyOptional({ example: '1234567890', pattern: '^\\d+$' })
  @IsOptional()
  @IsString({ message: 'Document number must be a string.' })
  @IsNotEmpty({ message: 'Document number cannot be empty.' })
  @Matches(/^\d+$/, { message: 'Document number must contain only digits.' })
  documentNumber: string;

  @ApiPropertyOptional({ enum: SignInRoleDto, example: SignInRoleDto.PATIENT })
  @IsOptional()
  @IsEnum(SignInRoleDto, { message: 'Role is invalid.' })
  role: SignInRoleDto;

  /** Legacy Cognito username accepted only when AUTH_PROVIDER=cognito. */
  @ApiPropertyOptional({ example: 'patient@example.com', format: 'email' })
  @IsOptional()
  @IsEmail({}, { message: 'Email address must be valid.' })
  email?: string;

  /**
   * The plaintext password provided by the user.
   */
  @ApiProperty({ example: 'ValidPass1!', format: 'password' })
  @IsDefined({ message: 'Password is required.' })
  @IsString({ message: 'Password must be a string.' })
  @IsNotEmpty({ message: 'Password cannot be empty.' })
  @Matches(/\S/, { message: 'Password cannot contain only whitespace.' })
  password: string;
}
