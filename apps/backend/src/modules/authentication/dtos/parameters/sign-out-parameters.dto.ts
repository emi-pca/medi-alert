// Copyright (c) 2026, MediAlert

import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/** Provider refresh token supplied when revoking a Cognito session. */
export class SignOutParametersDto {
  /**
   * The opaque refresh token to revoke at the provider.
   *
   * It remains optional at the transport boundary because local authentication
   * can revoke a session using only its access-token session claim. Cognito
   * requires this field to perform provider-side revocation.
   */
  @ApiPropertyOptional({
    example: '<opaque-refresh-token>',
    format: 'password',
    description: 'Optional for local access-token logout; required when AUTH_PROVIDER=cognito.',
  })
  @IsOptional()
  @IsString({ message: 'Refresh token must be a string.' })
  @IsNotEmpty({ message: 'Refresh token cannot be empty.' })
  @Matches(/\S/, { message: 'Refresh token cannot contain only whitespace.' })
  refreshToken?: string;
}
