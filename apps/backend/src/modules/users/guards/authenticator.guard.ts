// Copyright (c) 2026, MediAlert

import { Authenticatable } from '@integrations/auth';
import { UserStatus } from '@integrations/database';
import type { Request } from 'express';
import { UsersRepository } from '@modules/users/repository/users.repository';
import type { AuthenticatedUser } from '../types/authenticated-user';
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

/**
 * Request shape augmented with the authenticated user.
 */
type AuthenticatedRequest = Request & { user: AuthenticatedUser };

/**
 * Guard that authenticates a user using the Authorization bearer token.
 */
@Injectable()
export class AuthenticatorGuard implements CanActivate {
  // MARK: - Constructor

  /**
   * Creates a new {@link AuthenticatorGuard}.
   *
   * @param authenticatable - Service responsible for decoding auth tokens.
   * @param usersRepository - Repository used to resolve the authenticated user.
   */
  constructor(
    private readonly authenticatable: Authenticatable,
    private readonly usersRepository: UsersRepository,
  ) {}

  /**
   * Validates the Authorization header, decodes the token, and attaches
   * the authenticated user to the request.
   *
   * @param context - Execution context containing the HTTP request.
   * @returns True when authentication succeeds.
   *
   * @throws UnauthorizedException when the token is missing,
   * invalid, or the user cannot be found.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

    if (!token) {
      throw new UnauthorizedException('Authorization token is required.');
    }

    const payload = await this.authenticatable.decode(token);
    const user = await this.usersRepository.findByCognitoSubject(payload.sub);

    if (!user) {
      throw new UnauthorizedException('Cognito identity is not linked to a local user.');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active.');
    }

    request.user = user as AuthenticatedUser;
    return true;
  }
}
