import { isHttpError } from '@/core/http';
import type { AccountRole, AccountUser, SessionTokens, SignedInAccount } from '../application/models/AuthModels';
import { SessionError, type SessionFailureReason } from '../application/models/SessionError';
import { SignInError, type SignInFailureReason } from '../application/models/SignInError';
import type { AuthenticationTokenResponseDto, RoleTypeDto, SignInResponseDto, UserResponseDto } from './SignInResponseDto';

const accountRoles: Record<RoleTypeDto, AccountRole> = {
  PATIENT: 'patient',
  PARAMEDIC: 'paramedic',
  DRIVER: 'unsupported',
  ADMIN: 'unsupported',
  '': 'unsupported',
};

/** Keeps only what the app needs; email and phone stay out of the session. */
export function mapUserResponse(user: UserResponseDto): AccountUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    role: accountRoles[user.roleType] ?? 'unsupported',
  };
}

/**
 * Maps a token bundle. A renewal may omit the refresh token (Cognito keeps the
 * original one); `previousRefreshToken` is kept in that case.
 */
export function mapTokenResponse(token: AuthenticationTokenResponseDto, previousRefreshToken?: string): SessionTokens {
  return {
    accessToken: token.accessToken,
    idToken: token.idToken,
    refreshToken: token.refreshToken || previousRefreshToken || '',
    accessTokenExpiresAt: token.expiresIn,
  };
}

export function mapSignInResponse({ user, token }: SignInResponseDto): SignedInAccount {
  return { user: mapUserResponse(user), tokens: mapTokenResponse(token) };
}

/**
 * Translates a transport failure into a sign-in failure. A `401` and a
 * validation error both mean "invalid credentials", so the screen never says
 * which value was wrong.
 */
export function toSignInError(cause: unknown): SignInError {
  if (cause instanceof SignInError) return cause;
  if (!isHttpError(cause)) return new SignInError('unknown', { cause });

  const reasons: Partial<Record<typeof cause.kind, SignInFailureReason>> = {
    unauthorized: 'invalidCredentials',
    validation: 'invalidCredentials',
    network: 'network',
    timeout: 'network',
    server: 'server',
  };
  return new SignInError(reasons[cause.kind] ?? 'unknown', { cause });
}

/**
 * Translates a transport failure during renewal. A rejected token (`401`,
 * `403`, `400`/`422`) means the session expired; connection and server
 * failures are transient.
 */
export function toSessionError(cause: unknown): SessionError {
  if (cause instanceof SessionError) return cause;
  if (!isHttpError(cause)) return new SessionError('unknown', { cause });

  const reasons: Partial<Record<typeof cause.kind, SessionFailureReason>> = {
    unauthorized: 'expired',
    forbidden: 'expired',
    validation: 'expired',
    network: 'network',
    timeout: 'network',
    server: 'server',
  };
  return new SessionError(reasons[cause.kind] ?? 'unknown', { cause });
}
