// Copyright (c) 2026, MediAlert

import { IsDefined, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Data Transfer Object representing the parameters required to
 * refresh an authentication session.
 *
 * This DTO is used when a client exchanges a refresh token for a
 * new access token and related session metadata.
 *
 * Validation is intentionally strict to:
 * - ensure the refresh token is present,
 * - prevent malformed input from reaching the authentication layer.
 */
export class RefreshTokenParametersDto {
  /**
   * Legacy-compatible ID token field.
   *
   * Cognito refresh no longer depends on this token being present or valid;
   * the provider-managed refresh token is sufficient. The field remains
   * optional to preserve the Mobile request contract.
   */
  @ApiPropertyOptional({ example: '<id-token>', description: 'Legacy-compatible Cognito field.' })
  @IsOptional()
  @IsString({ message: 'ID token must be a string.' })
  @IsNotEmpty({ message: 'ID token cannot be empty.' })
  @Matches(/\S/, { message: 'ID token cannot contain only whitespace.' })
  idToken?: string;

  /**
   * The refresh token issued to the client during authentication.
   *
   * This token is used to validate the session refresh request and is
   * typically time-bound and revocable.
   */
  @ApiProperty({ example: '<opaque-refresh-token>', format: 'password' })
  @IsDefined({ message: 'Refresh token is required.' })
  @IsString({ message: 'Refresh token must be a string.' })
  @IsNotEmpty({ message: 'Refresh token cannot be empty.' })
  @Matches(/\S/, { message: 'Refresh token cannot contain only whitespace.' })
  refreshToken: string;
}
