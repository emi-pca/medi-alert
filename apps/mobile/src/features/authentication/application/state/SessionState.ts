import type { AuthenticatedUser } from '../models/AuthModels';

/**
 * `restoring` while a stored session is renewed at startup; `anonymous` with
 * `expired: true` when a renewal was rejected and the person must sign in again;
 * `unavailable` when a stored session could not be restored for lack of
 * connection or a server error, and the person can retry (ADR-004).
 */
export type SessionState =
  | { status: 'restoring' }
  | { status: 'unavailable'; reason: 'network' | 'server'; retrying: boolean }
  | { status: 'anonymous'; expired: boolean }
  | { status: 'authenticated'; user: AuthenticatedUser };
