import type { AccountUser, SessionTokens } from '../models/AuthModels';
import type { StoredSessionTokens } from '@/core/session';

/**
 * Renewal and identity of an existing session (`POST /refresh-token` and
 * `GET /users/me`). Implementations reject with a `SessionError`.
 */
export interface SessionRepository {
  refresh(tokens: StoredSessionTokens): Promise<SessionTokens>;
  getCurrentUser(accessToken: string): Promise<AccountUser>;
}
