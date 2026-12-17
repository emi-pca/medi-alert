import type { AuthenticatedUser } from '../models/AuthModels';

/**
 * `restoring` while a stored session is renewed at startup; `anonymous` with
 * `expired: true` when a renewal was rejected and the person must sign in again.
 */
export type SessionState =
  | { status: 'restoring' }
  | { status: 'anonymous'; expired: boolean }
  | { status: 'authenticated'; user: AuthenticatedUser };
