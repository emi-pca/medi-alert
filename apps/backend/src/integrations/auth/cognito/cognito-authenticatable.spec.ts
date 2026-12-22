// Copyright (c) 2026, MediAlert

import {
  DecodeTokenError,
  RefreshTokenError,
  UserAlreadyConfirmedError,
} from '../error/authenticatable-error';
import { generateKeyPairSync } from 'node:crypto';
import jwt, { SignOptions } from 'jsonwebtoken';
import { CognitoAuthenticatable, normalizeVerifiedCognitoClaims } from './cognito-authenticatable';
import { JwksClient } from 'jwks-rsa';
import { NotAuthorizedException } from '@aws-sdk/client-cognito-identity-provider';

const options = { clientId: 'configured-client' };

function claims(overrides: Record<string, unknown> = {}) {
  return {
    sub: 'subject-1',
    email: 'user@example.com',
    'cognito:username': 'user@example.com',
    token_use: 'access',
    client_id: options.clientId,
    exp: 1_900_000_000,
    ...overrides,
  };
}

describe('normalizeVerifiedCognitoClaims', () => {
  it('preserves the subject from an access token for the configured client', () => {
    expect(normalizeVerifiedCognitoClaims(claims(), options)).toMatchObject({
      sub: 'subject-1',
      email: 'user@example.com',
    });
  });

  it('accepts an ID token only when its audience matches the configured client', () => {
    expect(
      normalizeVerifiedCognitoClaims(
        claims({ token_use: 'id', aud: options.clientId, client_id: undefined }),
        options,
        'id',
      ).sub,
    ).toBe('subject-1');
  });

  it.each([
    { token_use: 'access', client_id: 'other-client' },
    { token_use: 'id', aud: 'other-client' },
    { token_use: 'refresh', client_id: options.clientId },
    { sub: '' },
  ])('rejects an untrusted claim set: %o', (override) => {
    expect(() => normalizeVerifiedCognitoClaims(claims(override), options)).toThrow(
      DecodeTokenError,
    );
  });
});

describe('CognitoAuthenticatable token verification', () => {
  const cognitoOptions = {
    clientId: 'configured-client',
    clientPoolId: 'us-east-1_pool',
    clientSecret: 'client-secret',
    region: 'us-east-1',
  };
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const getSigningKey = jest.spyOn(JwksClient.prototype, 'getSigningKey');
  getSigningKey.mockResolvedValue({
    kid: 'test-key',
    alg: 'RS256',
    getPublicKey: () => publicKey.export({ type: 'spki', format: 'pem' }).toString(),
    publicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString(),
  } as never);
  const authentication = new CognitoAuthenticatable(cognitoOptions);
  const issuer = 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_pool';

  afterAll(() => getSigningKey.mockRestore());

  function signedToken(
    overrides: Record<string, unknown> = {},
    expiresIn: SignOptions['expiresIn'] = '5m',
  ) {
    return jwt.sign(
      {
        sub: 'subject-1',
        'cognito:username': 'user@example.com',
        token_use: 'access',
        client_id: cognitoOptions.clientId,
        scope: 'openid',
        ...overrides,
      },
      privateKey,
      {
        algorithm: 'RS256',
        issuer,
        expiresIn,
        keyid: 'test-key',
      },
    );
  }

  it('accepts a signed access token and identifies its token purpose', async () => {
    await expect(authentication.decode(signedToken(), 'access')).resolves.toMatchObject({
      provider: 'cognito',
      tokenUse: 'access',
      sub: 'subject-1',
    });
  });

  it('rejects an ID token when an access token is required', async () => {
    const idToken = signedToken({ token_use: 'id', aud: cognitoOptions.clientId });

    await expect(authentication.decode(idToken, 'access')).rejects.toBeInstanceOf(DecodeTokenError);
  });

  it('accepts an ID token only when explicitly requested', async () => {
    const idToken = signedToken({
      token_use: 'id',
      aud: cognitoOptions.clientId,
      client_id: undefined,
    });

    await expect(authentication.decode(idToken, 'id')).resolves.toMatchObject({
      provider: 'cognito',
      tokenUse: 'id',
    });
  });

  it('rejects an expired ID token before Cognito refresh can use it', async () => {
    const expiredIdToken = signedToken(
      { token_use: 'id', aud: cognitoOptions.clientId, client_id: undefined },
      -1,
    );

    await expect(authentication.decode(expiredIdToken, 'id')).rejects.toBeInstanceOf(
      DecodeTokenError,
    );
  });

  it.each([
    { token_use: 'access', client_id: 'other-client' },
    { token_use: 'id', aud: 'other-client' },
    { sub: '' },
  ])('rejects a signed token with an untrusted claim: %o', async (override) => {
    const tokenUse = override.token_use === 'id' ? 'id' : 'access';
    const token = signedToken({
      ...override,
      ...(tokenUse === 'id' ? { aud: override.aud ?? cognitoOptions.clientId } : {}),
    });

    await expect(authentication.decode(token, tokenUse)).rejects.toBeInstanceOf(DecodeTokenError);
  });

  it('rejects a token signed with an unsupported algorithm', async () => {
    const token = jwt.sign(
      { sub: 'subject-1', token_use: 'access', client_id: cognitoOptions.clientId },
      'not-an-rsa-key',
      { algorithm: 'HS256', issuer, expiresIn: '5m', keyid: 'test-key' },
    );

    await expect(authentication.decode(token, 'access')).rejects.toBeInstanceOf(DecodeTokenError);
  });

  it('refreshes with the opaque refresh token without requiring an ID token', async () => {
    const accessToken = signedToken();
    const idToken = signedToken({
      token_use: 'id',
      aud: cognitoOptions.clientId,
      client_id: undefined,
    });
    const send = jest
      .spyOn(
        (authentication as unknown as { cognitoClient: { send: jest.Mock } }).cognitoClient,
        'send',
      )
      .mockResolvedValueOnce({
        AuthenticationResult: {
          AccessToken: accessToken,
          IdToken: idToken,
          RefreshToken: 'rotated-refresh-token',
          ExpiresIn: 900,
        },
      });

    const result = await authentication.refreshToken({
      username: '',
      refreshToken: 'opaque-token',
    });
    const command = send.mock.calls[0][0] as { input: Record<string, unknown> };

    expect(result.refreshToken).toBe('rotated-refresh-token');
    expect(command.input).toMatchObject({
      RefreshToken: 'opaque-token',
      ClientId: cognitoOptions.clientId,
      ClientSecret: cognitoOptions.clientSecret,
    });
    expect(command.input).not.toHaveProperty('USERNAME');
    expect(command.input).not.toHaveProperty('SECRET_HASH');
    send.mockRestore();
  });

  it('returns the provider-issued subject from sign-up', async () => {
    const send = jest
      .spyOn(
        (authentication as unknown as { cognitoClient: { send: jest.Mock } }).cognitoClient,
        'send',
      )
      .mockResolvedValueOnce({ UserSub: 'provider-subject-1' });

    await expect(
      authentication.signUp({ username: 'user@example.com', password: 'ValidPass1!' }),
    ).resolves.toEqual({
      cognitoSubject: 'provider-subject-1',
      username: 'user@example.com',
    });
    send.mockRestore();
  });

  it('normalizes an already-confirmed provider account for idempotent retries', async () => {
    const alreadyConfirmed = Object.create(
      NotAuthorizedException.prototype,
    ) as NotAuthorizedException;
    Object.defineProperty(alreadyConfirmed, 'message', {
      value: 'User cannot be confirmed. Current status is CONFIRMED',
    });
    const send = jest
      .spyOn(
        (authentication as unknown as { cognitoClient: { send: jest.Mock } }).cognitoClient,
        'send',
      )
      .mockRejectedValueOnce(alreadyConfirmed);

    await expect(
      authentication.confirmSignUp({ username: 'user@example.com', confirmationCode: '123456' }),
    ).rejects.toBeInstanceOf(UserAlreadyConfirmedError);
    send.mockRestore();
  });

  it('normalizes an invalid Cognito refresh response', async () => {
    const send = jest
      .spyOn(
        (authentication as unknown as { cognitoClient: { send: jest.Mock } }).cognitoClient,
        'send',
      )
      .mockRejectedValueOnce(new Error('provider refresh details'));

    await expect(
      authentication.refreshToken({ username: '', refreshToken: 'invalid-token' }),
    ).rejects.toBeInstanceOf(RefreshTokenError);
    send.mockRestore();
  });

  it('preserves the submitted refresh token when Cognito does not rotate it', async () => {
    const send = jest
      .spyOn(
        (authentication as unknown as { cognitoClient: { send: jest.Mock } }).cognitoClient,
        'send',
      )
      .mockResolvedValueOnce({
        AuthenticationResult: {
          AccessToken: 'new-access-token',
          IdToken: 'new-id-token',
          ExpiresIn: 900,
        },
      });

    const result = await authentication.refreshToken({
      username: '',
      refreshToken: 'unrotated-refresh-token',
    });

    expect(result.refreshToken).toBe('unrotated-refresh-token');
    send.mockRestore();
  });

  it('treats an already revoked Cognito token as an idempotent logout', async () => {
    const alreadyRevoked = Object.create(
      NotAuthorizedException.prototype,
    ) as NotAuthorizedException;
    const send = jest
      .spyOn(
        (authentication as unknown as { cognitoClient: { send: jest.Mock } }).cognitoClient,
        'send',
      )
      .mockRejectedValueOnce(alreadyRevoked);

    await expect(authentication.revoke('already-revoked-token')).resolves.toBeUndefined();
    send.mockRestore();
  });

  it('does not hide transient Cognito revocation failures', async () => {
    const send = jest
      .spyOn(
        (authentication as unknown as { cognitoClient: { send: jest.Mock } }).cognitoClient,
        'send',
      )
      .mockRejectedValueOnce(new Error('temporary provider outage'));

    await expect(authentication.revoke('opaque-token')).rejects.toBeInstanceOf(RefreshTokenError);
    send.mockRestore();
  });
});
