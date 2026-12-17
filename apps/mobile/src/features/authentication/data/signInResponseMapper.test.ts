import { HttpError, type HttpErrorKind } from '@/core/http';
import { SessionError } from '../application/models/SessionError';
import { SignInError } from '../application/models/SignInError';
import type { RoleTypeDto, SignInResponseDto } from './SignInResponseDto';
import { mapSignInResponse, mapTokenResponse, toSessionError, toSignInError } from './signInResponseMapper';

const response = (roleType: RoleTypeDto): SignInResponseDto => ({
  user: { id: 'id-1', email: 'persona@example.test', firstName: 'Persona', lastName: 'De Prueba', phone: '+570000000000', roleType },
  token: { accessToken: 'access', expiresIn: '2099-01-01T00:00:00.000Z', idToken: 'id', refreshToken: 'refresh' },
});

describe('signInResponseMapper', () => {
  it('keeps the user without contact data and renames the expiry', () => {
    expect(mapSignInResponse(response('PATIENT'))).toEqual({
      user: { id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role: 'patient' },
      tokens: { accessToken: 'access', idToken: 'id', refreshToken: 'refresh', accessTokenExpiresAt: '2099-01-01T00:00:00.000Z' },
    });
  });

  it.each<[RoleTypeDto, string]>([
    ['PATIENT', 'patient'],
    ['PARAMEDIC', 'paramedic'],
    ['DRIVER', 'unsupported'],
    ['ADMIN', 'unsupported'],
    ['', 'unsupported'],
    ['OTHER' as RoleTypeDto, 'unsupported'],
  ])('maps role %p to %s', (roleType, role) => {
    expect(mapSignInResponse(response(roleType)).user.role).toBe(role);
  });

  it.each<[HttpErrorKind, string]>([
    ['unauthorized', 'invalidCredentials'],
    ['validation', 'invalidCredentials'],
    ['network', 'network'],
    ['timeout', 'network'],
    ['server', 'server'],
    ['forbidden', 'unknown'],
    ['conflict', 'unknown'],
    ['unknown', 'unknown'],
  ])('translates %s into %s and keeps the cause', (kind, reason) => {
    const cause = new HttpError(kind);
    const error = toSignInError(cause);

    expect(error.reason).toBe(reason);
    expect(error.cause).toBe(cause);
  });

  it('keeps a sign-in error and wraps any other failure as unknown', () => {
    const existing = new SignInError('roleMismatch');
    const other = new Error('unexpected');

    expect(toSignInError(existing)).toBe(existing);
    expect(toSignInError(other).reason).toBe('unknown');
    expect(toSignInError(other).cause).toBe(other);
  });

  it('keeps the previous refresh token when a renewal omits it', () => {
    const renewed = { accessToken: 'a2', expiresIn: '2099-01-01T00:00:00.000Z', idToken: 'i2', refreshToken: '' };

    expect(mapTokenResponse(renewed, 'refresh-1').refreshToken).toBe('refresh-1');
    expect(mapTokenResponse(renewed).refreshToken).toBe('');
    expect(mapTokenResponse({ ...renewed, refreshToken: 'refresh-2' }, 'refresh-1').refreshToken).toBe('refresh-2');
  });

  it.each<[HttpErrorKind, string]>([
    ['unauthorized', 'expired'],
    ['forbidden', 'expired'],
    ['validation', 'expired'],
    ['network', 'network'],
    ['timeout', 'network'],
    ['server', 'server'],
    ['conflict', 'unknown'],
    ['unknown', 'unknown'],
  ])('translates a renewal %s failure into %s', (kind, reason) => {
    const cause = new HttpError(kind);

    expect(toSessionError(cause).reason).toBe(reason);
    expect(toSessionError(cause).cause).toBe(cause);
  });

  it('keeps a session error and wraps any other renewal failure as unknown', () => {
    const existing = new SessionError('expired');

    expect(toSessionError(existing)).toBe(existing);
    expect(toSessionError('oops').reason).toBe('unknown');
  });
});
