// Copyright (c) 2026, MediAlert

import { Authenticatable } from '@integrations/auth';
import { UserStatus } from '@integrations/database';
import type { Request } from 'express';
import { UsersRepository } from '@modules/users/repository/users.repository';
import type { AuthenticatedUser } from '../types/authenticated-user';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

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
    @Optional() private readonly config?: ConfigService,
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

    if (!token) throw new UnauthorizedException('Authentication is required.');

    const provider = this.config?.get<'local' | 'cognito'>('AUTH_PROVIDER');
    if (!provider) throw new UnauthorizedException('Authentication is required.');

    const payload = await this.authenticatable.decode(token, 'access');
    if (payload.provider !== provider || payload.tokenUse !== 'access') {
      throw new UnauthorizedException('Authentication is required.');
    }

    const user =
      provider === 'local'
        ? await this.usersRepository.findById(payload.sub)
        : await this.usersRepository.findByCognitoSubject(payload.sub);

    if (!user) throw new UnauthorizedException('Authentication is required.');

    if (user.status !== UserStatus.ACTIVE || user.deletedAt !== null)
      throw new UnauthorizedException('Authentication is required.');

    if (provider === 'local') {
      const localProvider = this.authenticatable as Authenticatable & {
        isSessionActive?: (sessionId: string, userId: string) => Promise<boolean>;
      };
      if (
        !payload.sessionId ||
        !(await localProvider.isSessionActive?.(payload.sessionId, user.id))
      ) {
        throw new UnauthorizedException('Authentication is required.');
      }
    }

    request.user = user as AuthenticatedUser;
    return true;
  }
}
