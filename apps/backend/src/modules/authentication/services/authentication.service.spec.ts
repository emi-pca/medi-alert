// Copyright (c) 2026, MediAlert

import { ConfigService } from '@nestjs/config';
import { RoleType, UserStatus } from '@integrations/database';
import type { AuthToken, AuthTokenPayload, Authenticatable } from '@integrations/auth';
import { DecodeTokenError } from '@integrations/auth';
import { AuthenticationService } from './authentication.service';
import { UnauthorizedError } from './error/authentication-service-error';

const refreshedToken: AuthToken = {
  accessToken: 'new-access-token',
  idToken: 'new-id-token',
  refreshToken: 'refresh-token',
  expiresIn: '2030-01-01T00:00:00.000Z',
};

const accessPayload: AuthTokenPayload = {
  sub: 'cognito-subject-1',
  email: 'user@example.com',
  username: 'user@example.com',
  exp: Date.now() + 60_000,
  provider: 'cognito',
  tokenUse: 'access',
};

const idPayload: AuthTokenPayload = {
  ...accessPayload,
  tokenUse: 'id',
};

function createService(
  user: { status: UserStatus; deletedAt?: Date | null } | null = {
    status: UserStatus.ACTIVE,
    deletedAt: null,
  },
) {
  const refreshToken = jest.fn().mockResolvedValue(refreshedToken);
  const revoke = jest.fn().mockResolvedValue(undefined);
  const decode = jest
    .fn()
    .mockImplementation((_token: string, tokenUse: 'access' | 'id') =>
      Promise.resolve(tokenUse === 'access' ? accessPayload : idPayload),
    );
  const authenticatable = {
    refreshToken,
    revoke,
    decode,
  } as unknown as Authenticatable;
  const usersRepository = {
    findByCognitoSubject: jest.fn().mockResolvedValue(user),
  };
  const service = new AuthenticationService(
    authenticatable,
    usersRepository as never,
    new ConfigService({ AUTH_PROVIDER: 'cognito' }),
  );

  return { service, authenticatable, usersRepository, refreshToken, revoke, decode };
}

describe('AuthenticationService Cognito refresh', () => {
  it('does not decode the previous ID token and validates the renewed identity', async () => {
    const { service, usersRepository, refreshToken, decode } = createService();

    await expect(service.refreshToken({ refreshToken: 'opaque-refresh-token' })).resolves.toBe(
      refreshedToken,
    );

    expect(refreshToken).toHaveBeenCalledWith({
      username: '',
      refreshToken: 'opaque-refresh-token',
    });
    expect(decode).toHaveBeenNthCalledWith(1, 'new-access-token', 'access');
    expect(decode).toHaveBeenNthCalledWith(2, 'new-id-token', 'id');
    expect(usersRepository.findByCognitoSubject).toHaveBeenCalledWith('cognito-subject-1');
  });

  it('rejects a renewed token pair whose identities do not match', async () => {
    const { service, usersRepository, decode } = createService();
    decode
      .mockResolvedValueOnce(accessPayload)
      .mockResolvedValueOnce({ ...idPayload, sub: 'different-subject' });

    await expect(
      service.refreshToken({ refreshToken: 'opaque-refresh-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(usersRepository.findByCognitoSubject).not.toHaveBeenCalled();
  });

  it('rejects a renewed token when its cryptographic validation fails', async () => {
    const { service, decode, usersRepository } = createService();
    decode.mockRejectedValueOnce(new DecodeTokenError());

    await expect(
      service.refreshToken({ refreshToken: 'opaque-refresh-token' }),
    ).rejects.toBeInstanceOf(DecodeTokenError);
    expect(usersRepository.findByCognitoSubject).not.toHaveBeenCalled();
  });

  it('rejects a refresh whose renewed subject is not linked locally', async () => {
    const { service } = createService(null);

    await expect(
      service.refreshToken({ refreshToken: 'opaque-refresh-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('rejects a renewed token pair for an inactive linked user', async () => {
    const { service } = createService({ status: UserStatus.INACTIVE });

    await expect(
      service.refreshToken({ refreshToken: 'opaque-refresh-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('rejects a refresh for a logically deleted linked user', async () => {
    const { service } = createService({ status: UserStatus.ACTIVE, deletedAt: new Date() });

    await expect(
      service.refreshToken({ refreshToken: 'opaque-refresh-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('rejects Cognito login for a logically deleted user', async () => {
    const signIn = jest.fn();
    const userRepository = {
      findByEmail: jest.fn().mockResolvedValue({
        email: 'deleted@example.com',
        status: UserStatus.ACTIVE,
        deletedAt: new Date(),
        role: { type: 'PATIENT' },
      }),
    };
    const service = new AuthenticationService(
      { signIn } as unknown as Authenticatable,
      userRepository as never,
      new ConfigService({ AUTH_PROVIDER: 'cognito' }),
    );

    await expect(
      service.signIn({ email: 'deleted@example.com', password: 'ValidPass1!' } as never),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(signIn).not.toHaveBeenCalled();
  });

  it('revokes Cognito refresh tokens idempotently when sign-out repeats', async () => {
    const { service, revoke } = createService();

    await service.signOut('current-access-token', 'opaque-refresh-token');
    await service.signOut('current-access-token', 'opaque-refresh-token');

    expect(revoke).toHaveBeenCalledTimes(2);
    expect(revoke).toHaveBeenLastCalledWith('opaque-refresh-token');
  });

  it('rejects Cognito logout when the refresh token is unavailable', async () => {
    const { service, revoke } = createService();

    await expect(service.signOut('current-access-token')).rejects.toBeInstanceOf(UnauthorizedError);
    expect(revoke).not.toHaveBeenCalled();
  });
});

describe('AuthenticationService local logout', () => {
  function createLocalService() {
    const decode = jest.fn().mockResolvedValue({ sessionId: 'session-a' });
    const revokeBySessionId = jest.fn().mockResolvedValue(true);
    const revokeRefreshToken = jest.fn().mockResolvedValue(true);
    const authenticatable = {
      decode,
      revokeBySessionId,
      revokeRefreshToken,
    } as unknown as Authenticatable;
    const service = new AuthenticationService(
      authenticatable,
      {} as never,
      new ConfigService({ AUTH_PROVIDER: 'local' }),
    );

    return { service, decode, revokeBySessionId, revokeRefreshToken };
  }

  it('rejects logout when no valid credential is provided', async () => {
    const { service, decode, revokeBySessionId, revokeRefreshToken } = createLocalService();

    await expect(service.signOut()).rejects.toBeInstanceOf(UnauthorizedError);
    expect(decode).not.toHaveBeenCalled();
    expect(revokeBySessionId).not.toHaveBeenCalled();
    expect(revokeRefreshToken).not.toHaveBeenCalled();
  });

  it('rejects logout when an invalid access token is supplied without refresh', async () => {
    const { service, decode, revokeBySessionId, revokeRefreshToken } = createLocalService();
    decode.mockRejectedValueOnce(new DecodeTokenError());

    await expect(service.signOut('expired-or-invalid-access-token')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
    expect(revokeBySessionId).not.toHaveBeenCalled();
    expect(revokeRefreshToken).not.toHaveBeenCalled();
  });

  it('does not revoke a refresh token from a different local session', async () => {
    const { service, revokeBySessionId, revokeRefreshToken } = createLocalService();
    revokeBySessionId.mockResolvedValue(false);

    await expect(service.signOut('access-session-a', 'refresh-session-b')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
    expect(revokeBySessionId).toHaveBeenCalledWith('session-a', 'refresh-session-b');
    expect(revokeRefreshToken).not.toHaveBeenCalled();
  });
});

describe('AuthenticationService public registration policy', () => {
  const parameters = {
    roleType: RoleType.PATIENT,
    email: 'new-patient@example.com',
    firstName: 'New',
    lastName: 'Patient',
    password: 'ValidPass1!',
    phone: '+57000000001',
  };

  function createRegistrationService(provider: 'local' | 'cognito') {
    const signUp = jest.fn().mockResolvedValue(undefined);
    const resendConfirmationCode = jest.fn().mockResolvedValue(undefined);
    const authenticatable = {
      signUp,
      resendConfirmationCode,
    } as unknown as Authenticatable;
    const usersRepository = {
      findByEmail: jest.fn().mockResolvedValue(null),
      isPhoneRegistered: jest.fn().mockResolvedValue(false),
      create: jest.fn().mockResolvedValue({ id: 'new-user' }),
      updateStatus: jest.fn().mockResolvedValue(undefined),
    };
    const service = new AuthenticationService(
      authenticatable,
      usersRepository as never,
      new ConfigService({ AUTH_PROVIDER: provider }),
    );

    return { service, signUp, resendConfirmationCode, usersRepository };
  }

  it('rejects local registration before touching PostgreSQL or the provider', async () => {
    const { service, signUp, usersRepository } = createRegistrationService('local');

    await expect(service.signUp(parameters)).rejects.toBeInstanceOf(UnauthorizedError);
    expect(usersRepository.findByEmail).not.toHaveBeenCalled();
    expect(usersRepository.create).not.toHaveBeenCalled();
    expect(signUp).not.toHaveBeenCalled();
  });

  it.each([RoleType.PARAMEDIC, RoleType.DRIVER, RoleType.ADMIN])(
    'rejects public %s registration before persistence or Cognito',
    async (roleType) => {
      const { service, signUp, usersRepository } = createRegistrationService('cognito');

      await expect(service.signUp({ ...parameters, roleType })).rejects.toBeInstanceOf(
        UnauthorizedError,
      );
      expect(usersRepository.findByEmail).not.toHaveBeenCalled();
      expect(usersRepository.create).not.toHaveBeenCalled();
      expect(signUp).not.toHaveBeenCalled();
    },
  );

  it.each([RoleType.PARAMEDIC, RoleType.DRIVER, RoleType.ADMIN])(
    'rejects a PATIENT registration request for a pending %s account before Cognito',
    async (roleType) => {
      const { service, signUp, resendConfirmationCode, usersRepository } =
        createRegistrationService('cognito');
      usersRepository.findByEmail.mockResolvedValue({
        id: 'existing-user',
        status: UserStatus.PENDING_CONFIRMATION,
        deletedAt: null,
        role: { type: roleType },
      });

      await expect(service.signUp(parameters)).rejects.toBeInstanceOf(UnauthorizedError);
      expect(signUp).not.toHaveBeenCalled();
      expect(resendConfirmationCode).not.toHaveBeenCalled();
      expect(usersRepository.create).not.toHaveBeenCalled();
      expect(usersRepository.updateStatus).not.toHaveBeenCalled();
    },
  );

  it('allows only a patient registration through the controlled Cognito flow', async () => {
    const { service, signUp, usersRepository } = createRegistrationService('cognito');

    await expect(service.signUp(parameters)).resolves.toBeUndefined();
    expect(usersRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ roleType: RoleType.PATIENT }),
    );
    expect(signUp).toHaveBeenCalledWith({
      username: parameters.email,
      password: parameters.password,
    });
  });
});
