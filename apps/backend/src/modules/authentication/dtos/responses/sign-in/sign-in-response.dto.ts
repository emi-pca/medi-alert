// Copyright (c) 2026, MediAlert

import { AuthToken } from '@integrations/auth';
import { RoleType, User } from '@integrations/database';
import { ApiProperty, ApiSchema } from '@nestjs/swagger';

/**
 * Data Transfer Object representing the response returned after a
 * successful sign-in operation.
 *
 * This DTO aggregates the authenticated user profile and the
 * issued authentication token bundle into a single response
 * returned to the client.
 */
export class SignInResponseDto {
  // Constructor

  /**
   * Creates a new {@link SignInResponseDto}.
   *
   * @param user - The authenticated user's public profile data.
   * @param token - The authentication token bundle issued for the session.
   */
  readonly user: UserResponseDto;

  readonly token: AuthenticationTokenResponseDto;

  constructor(user: UserResponseDto, token: AuthenticationTokenResponseDto) {
    this.user = user;
    this.token = token;
  }
}

/**
 * Data Transfer Object representing authentication tokens returned
 * to the client.
 *
 * This DTO exposes a read-only, normalized view of authentication
 * tokens derived from the domain-level {@link AuthToken}.
 */
export class AuthenticationTokenResponseDto {
  /**
   * Short-lived token used to authorize requests to protected resources.
   */
  @ApiProperty({ example: '<jwt-access-token>' })
  readonly accessToken: string;

  /**
   * The exact date and time at which the access token expires (ISO 8601).
   */
  @ApiProperty({ example: '2030-01-01T00:00:00.000Z', format: 'date-time' })
  readonly expiresIn: string;

  /**
   * Token containing identity-related claims about the authenticated user.
   */
  @ApiProperty({ example: '<jwt-id-token>' })
  readonly idToken: string;

  /**
   * Long-lived token used to obtain new access tokens without
   * re-authenticating the user.
   */
  @ApiProperty({ example: '<opaque-refresh-token>' })
  readonly refreshToken: string;

  // Static methods

  /**
   * Creates an {@link AuthenticationTokenResponseDto} from a domain-level
   * {@link AuthToken}.
   *
   * This method serves as a mapping boundary between the domain model
   * and the API response layer.
   *
   * @param authToken - The domain authentication token bundle.
   * @returns A response DTO suitable for API responses.
   */
  static from(authToken: AuthToken): AuthenticationTokenResponseDto {
    return {
      accessToken: authToken.accessToken,
      expiresIn: authToken.expiresIn,
      idToken: authToken.idToken,
      refreshToken: authToken.refreshToken,
    };
  }
}

/**
 * Data Transfer Object representing a user profile returned to the client.
 *
 * This DTO exposes a read-only, sanitized view of the application-level
 * user entity suitable for API responses.
 */
@ApiSchema({ name: 'LoginUserResponse' })
export class UserResponseDto {
  /**
   * Unique identifier of the user.
   */
  @ApiProperty({ example: 'user-uuid' })
  readonly id: string;

  /**
   * Email address associated with the user account.
   */
  @ApiProperty({ example: 'patient@example.com', format: 'email' })
  readonly email: string;

  /**
   * The user's given (first) name.
   */
  @ApiProperty({ example: 'Marcos' })
  readonly firstName: string;

  /**
   * The user's family (last) name.
   */
  @ApiProperty({ example: 'Patient' })
  readonly lastName: string;

  /**
   * The user's phone number.
   */
  @ApiProperty({ example: '+573001234567' })
  readonly phone: string;
  /**
   * Role assigned to the authenticated user.
   */
  @ApiProperty({ enum: RoleType, example: RoleType.PATIENT })
  readonly roleType: RoleType | '';

  // Static methods

  /**
   * Creates a {@link UserResponseDto} from a domain-level {@link User}.
   *
   * This method acts as a mapping boundary between the domain
   * entity and the API response layer.
   *
   * @param user - The domain user entity.
   * @returns A response DTO suitable for API responses.
   */
  static from(user: User & { role?: { type: RoleType } | null }): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      roleType: user.role?.type ?? '',
    };
  }
}
