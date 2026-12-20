// Copyright (c) 2026, MediAlert

import { DecodeTokenError } from '../error/authenticatable-error';
import { normalizeVerifiedCognitoClaims } from './cognito-authenticatable';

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
