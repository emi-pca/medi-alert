/**
 * Why a sign-in attempt failed. `invalidCredentials` never says which value
 * was wrong; `roleMismatch` and `roleNotSupported` are decided by `useSignIn`.
 */
export type SignInFailureReason =
  | 'invalidCredentials'
  | 'roleMismatch'
  | 'roleNotSupported'
  | 'network'
  | 'server'
  | 'unknown';

/** Failure of a sign-in attempt. The original cause is kept but never shown. */
export class SignInError extends Error {
  override readonly name = 'SignInError';

  constructor(readonly reason: SignInFailureReason, options?: { cause?: unknown }) {
    super(`Sign-in failed: ${reason}`, options);
  }
}
