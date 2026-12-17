import type { AccountUser, SessionTokens } from '../models/AuthModels';
import type { StoredSessionTokens } from '@/core/session';

/**
 * Renewal, identity and revocation of an existing session (`POST /refresh-token`,
 * `GET /users/me` and the revocation that MAB-43 adds). Implementations reject
 * with a `SessionError`.
 */
export interface SessionRepository {
  refresh(tokens: StoredSessionTokens): Promise<SessionTokens>;
  getCurrentUser(accessToken: string): Promise<AccountUser>;
  /** Asks the server to invalidate the session tokens. */
  revoke(tokens: StoredSessionTokens): Promise<void>;
}
