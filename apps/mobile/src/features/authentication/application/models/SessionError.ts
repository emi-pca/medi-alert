/**
 * Why a session could not be renewed. Only `expired` ends the session; the
 * other reasons are transient and keep the stored tokens for a later attempt.
 */
export type SessionFailureReason = 'expired' | 'network' | 'server' | 'unknown';

/** Failure to renew or identify a session. The original cause is kept but never shown. */
export class SessionError extends Error {
  override readonly name = 'SessionError';

  constructor(readonly reason: SessionFailureReason, options?: { cause?: unknown }) {
    super(`Session renewal failed: ${reason}`, options);
  }
}
