// Copyright (c) 2026, MediAlert

import type { Address, RoleType, User } from '@integrations/database';
import { AddressResponseDto } from '../index';

/**
 * Data Transfer Object representing a user response with
 * null values normalized to empty strings.
 */
export class UserResponseDto {
  /**
   * Unique identifier of the user.
   */
  readonly id: string;

  /**
   * The user's address details, or null when absent.
   */
  readonly address: AddressResponseDto | null;

  /**
   * ISO timestamp when the user was created.
   */
  readonly createdAt: string;

  /**
   * ISO timestamp when the user was soft-deleted, or empty when absent.
   */
  readonly deletedAt: string;

  /**
   * Email address associated with the user account.
   */
  readonly email: string;

  /**
   * The user's given (first) name.
   */
  readonly firstName: string;

  /**
   * The user's family (last) name.
   */
  readonly lastName: string;

  /**
   * ISO timestamp when the password was last updated, or empty when absent.
   */
  readonly passwordUpdatedAt: string;

  /**
   * The user's phone number.
   */
  readonly phone: string;

  /**
   * The profile picture URL, or empty when absent.
   */
  readonly profilePictureUrl: string;

  /**
   * The current user status.
   */
  readonly status: string;

  /**
   * ISO timestamp when the user was last updated.
   */
  readonly updatedAt: string;

  /** Role resolved from PostgreSQL for the authenticated user. */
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
