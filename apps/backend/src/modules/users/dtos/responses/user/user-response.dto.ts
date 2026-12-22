// Copyright (c) 2026, MediAlert

import { RoleType } from '@integrations/database';
import type { Address, User } from '@integrations/database';
import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { AddressResponseDto } from '../index';

/**
 * Data Transfer Object representing a user response with
 * null values normalized to empty strings.
 */
@ApiSchema({ name: 'UserProfileResponse' })
export class UserResponseDto {
  /**
   * Unique identifier of the user.
   */
  @ApiProperty({ example: 'user-uuid' })
  readonly id: string;

  /**
   * The user's address details, or null when absent.
   */
  @ApiProperty({ type: () => AddressResponseDto, nullable: true })
  readonly address: AddressResponseDto | null;

  /**
   * ISO timestamp when the user was created.
   */
  @ApiProperty({ example: '2026-01-01T00:00:00.000Z', format: 'date-time' })
  readonly createdAt: string;

  /**
   * ISO timestamp when the user was soft-deleted, or empty when absent.
   */
  @ApiProperty({ example: '', nullable: true })
  readonly deletedAt: string;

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
   * ISO timestamp when the password was last updated, or empty when absent.
   */
  @ApiProperty({ example: '', nullable: true })
  readonly passwordUpdatedAt: string;

  /**
   * The user's phone number.
   */
  @ApiProperty({ example: '+573001234567' })
  readonly phone: string;

  /**
   * The profile picture URL, or empty when absent.
   */
  @ApiProperty({ example: '', nullable: true })
  readonly profilePictureUrl: string;

  /**
   * The current user status.
   */
  @ApiProperty({ example: 'ACTIVE' })
  readonly status: string;

  /**
   * ISO timestamp when the user was last updated.
   */
  @ApiProperty({ example: '2026-01-01T00:00:00.000Z', format: 'date-time' })
  readonly updatedAt: string;

  /** Role resolved from PostgreSQL for the authenticated user. */
  @ApiProperty({ enum: RoleType, example: RoleType.PATIENT })
  readonly roleType: RoleType | '';

  /**
   * Creates a {@link UserResponseDto} from a domain user entity.
   */
  static from(
    user: User & { address?: Address | null; role?: { type: RoleType } | null },
  ): UserResponseDto {
    return {
      id: user.id,
      address: user.address ? AddressResponseDto.from(user.address) : null,
      createdAt: user.createdAt?.toISOString() ?? '',
      deletedAt: user.deletedAt?.toISOString() ?? '',
      email: user.email ?? '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      passwordUpdatedAt: user.passwordUpdatedAt?.toISOString() ?? '',
      phone: user.phone ?? '',
      profilePictureUrl: user.profilePictureUrl ?? '',
      status: user.status ?? '',
      updatedAt: user.updatedAt?.toISOString() ?? '',
      roleType: user.role?.type ?? '',
    };
  }
}
