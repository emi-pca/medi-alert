import { isHttpError } from '@/core/http';
import type { AccountRole, SignedInAccount } from '../application/models/AuthModels';
import { SignInError, type SignInFailureReason } from '../application/models/SignInError';
import type { RoleTypeDto, SignInResponseDto } from './SignInResponseDto';

const accountRoles: Record<RoleTypeDto, AccountRole> = {
  PATIENT: 'patient',
  PARAMEDIC: 'paramedic',
  DRIVER: 'unsupported',
  ADMIN: 'unsupported',
  '': 'unsupported',
};

/** Keeps only what the app needs; email and phone stay out of the session. */
export function mapSignInResponse({ user, token }: SignInResponseDto): SignedInAccount {
  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      role: accountRoles[user.roleType] ?? 'unsupported',
    },
    tokens: {
      accessToken: token.accessToken,
      idToken: token.idToken,
      refreshToken: token.refreshToken,
      accessTokenExpiresAt: token.expiresIn,
    },
  };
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
