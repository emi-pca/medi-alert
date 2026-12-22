// Copyright (c) 2026, MediAlert

import { UserStatus, type User } from '@integrations/database';
import type { Authenticatable, AuthTokenPayload } from '@integrations/auth';
import type { ExecutionContext } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthenticatorGuard } from './authenticator.guard';

function createContext(request: {
  headers: { authorization: string };
  user?: User;
}): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

function createUser(status: UserStatus = UserStatus.ACTIVE): User {
  return {
    id: 'user-1',
    cognitoSubject: 'subject-1',
    email: 'user@example.com',
    firstName: 'Test',
    lastName: 'User',
    phone: '+57000000000',
    status,
    roleId: 'role-1',
    companyId: null,
    address: null,
    patient: null,
    paramedic: null,
    driver: null,
    deletedAt: null,
    passwordUpdatedAt: null,
    profilePictureUrl: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as User;
}

const payload: AuthTokenPayload = {
  sub: 'subject-1',
  email: 'user@example.com',
  username: 'user@example.com',
  exp: Date.now() + 60_000,
  provider: 'cognito',
  tokenUse: 'access',
};

const cognitoConfig = new ConfigService({ AUTH_PROVIDER: 'cognito' });

describe('AuthenticatorGuard', () => {
  it('resolves the local user by Cognito subject', async () => {
    const request: { headers: { authorization: string }; user?: User } = {
      headers: { authorization: 'Bearer token' },
    };
    const user = createUser();
    const authenticatable = {
      decode: jest.fn().mockResolvedValue(payload),
    } as unknown as Authenticatable;
    const usersRepository = {
      findByCognitoSubject: jest.fn().mockResolvedValue(user),
    };
    const guard = new AuthenticatorGuard(authenticatable, usersRepository as never, cognitoConfig);

    await expect(guard.canActivate(createContext(request))).resolves.toBe(true);

    expect(usersRepository.findByCognitoSubject).toHaveBeenCalledWith('subject-1');
    expect(request.user).toBe(user);
  });

  it('rejects a valid token whose subject is not linked locally', async () => {
    const authenticatable = {
      decode: jest.fn().mockResolvedValue(payload),
    } as unknown as Authenticatable;
    const usersRepository = { findByCognitoSubject: jest.fn().mockResolvedValue(null) };
    const guard = new AuthenticatorGuard(authenticatable, usersRepository as never, cognitoConfig);

    await expect(
      guard.canActivate(createContext({ headers: { authorization: 'Bearer token' } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects an inactive locally linked account', async () => {
    const authenticatable = {
      decode: jest.fn().mockResolvedValue(payload),
    } as unknown as Authenticatable;
    const usersRepository = {
      findByCognitoSubject: jest.fn().mockResolvedValue(createUser(UserStatus.INACTIVE)),
    };
    const guard = new AuthenticatorGuard(authenticatable, usersRepository as never, cognitoConfig);

    await expect(
      guard.canActivate(createContext({ headers: { authorization: 'Bearer token' } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a logically deleted locally linked account', async () => {
    const authenticatable = {
      decode: jest.fn().mockResolvedValue(payload),
    } as unknown as Authenticatable;
    const usersRepository = {
      findByCognitoSubject: jest.fn().mockResolvedValue({
        ...createUser(),
        deletedAt: new Date(),
      }),
    };
    const guard = new AuthenticatorGuard(authenticatable, usersRepository as never, cognitoConfig);

    await expect(
      guard.canActivate(createContext({ headers: { authorization: 'Bearer token' } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a token that is not an access token', async () => {
    const authenticatable = {
      decode: jest.fn().mockResolvedValue({ ...payload, tokenUse: 'id' }),
    } as unknown as Authenticatable;
    const usersRepository = { findByCognitoSubject: jest.fn() };
    const guard = new AuthenticatorGuard(authenticatable, usersRepository as never, cognitoConfig);

    await expect(
      guard.canActivate(createContext({ headers: { authorization: 'Bearer token' } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(usersRepository.findByCognitoSubject).not.toHaveBeenCalled();
  });

  it('fails closed when provider configuration is unavailable', async () => {
    const decode = jest.fn();
    const authenticatable = { decode } as unknown as Authenticatable;
    const usersRepository = { findByCognitoSubject: jest.fn() };
    const guard = new AuthenticatorGuard(authenticatable, usersRepository as never);

    await expect(
      guard.canActivate(createContext({ headers: { authorization: 'Bearer token' } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(decode).not.toHaveBeenCalled();
  });
});
