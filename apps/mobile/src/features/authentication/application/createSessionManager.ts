import type { SessionStorage } from '@/core/session';
import type { AuthenticatedSession, SessionTokens } from './models/AuthModels';
import { SessionError } from './models/SessionError';
import type { SessionRepository } from './ports/SessionRepository';
import type { SessionState } from './state/SessionState';

/** Renew this long before the access token expires, so a request never carries an expired token. */
export const RENEW_BEFORE_EXPIRY_MS = 60_000;

export type SessionManagerOptions = {
  storage: SessionStorage;
  repository: SessionRepository;
  /** Current time in milliseconds; replaceable in tests. */
  now?: () => number;
};

export interface SessionManager {
  getState(): SessionState;
  /** Notifies every state change; returns the unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Restores a stored session once, at startup. Later calls return the same attempt. */
  restore(): Promise<void>;
  /** Tries again after `unavailable`; does nothing in any other state or while a retry is running. */
  retryRestore(): Promise<void>;
  /** Starts the session returned by sign-in and stores its long-lived tokens. */
  establish(session: AuthenticatedSession): Promise<void>;
  /** Valid access token for a request, renewed first when it is about to expire. */
  getAccessToken(): Promise<string | undefined>;
  /** Renews the access token. Concurrent callers share a single renewal. */
  renew(): Promise<string | undefined>;
  /** Leaves the "session expired" state once the person has seen it. */
  acknowledgeExpiry(): void;
  /**
   * Ends the session: asks the server to revoke the tokens, then clears them
   * from the device even when the revocation fails.
   */
  signOut(): Promise<void>;
}

/**
 * Session lifecycle (ADR-002). The access token stays in memory; the id and
 * refresh tokens are kept in `storage`. A rejected renewal clears the stored
 * tokens and reports the session as expired; a transient failure (no
 * connection, server error) keeps them, and at startup the person can retry
 * (ADR-004). Nothing is logged.
 */
export function createSessionManager({ storage, repository, now = Date.now }: SessionManagerOptions): SessionManager {
  let state: SessionState = { status: 'restoring' };
  let session: AuthenticatedSession | undefined;
  /** Changes whenever the session is replaced or ended, so stale renewals are discarded. */
  let generation = 0;
  let restoring: Promise<void> | undefined;
  let renewing: Promise<string | undefined> | undefined;
  const listeners = new Set<() => void>();

  function setState(next: SessionState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  async function persist(tokens: SessionTokens) {
    try {
      await storage.write({ idToken: tokens.idToken, refreshToken: tokens.refreshToken });
    } catch {
      // The session still works in memory; it will not survive a restart.
    }
  }

  async function expire() {
    generation += 1;
    session = undefined;
    try {
      await storage.clear();
    } catch {
      // Nothing else can be done; the tokens are no longer used in memory.
    }
    setState({ status: 'anonymous', expired: true });
  }

  async function restoreStoredSession() {
    const attempt = generation;
    let stored;
    try {
      stored = await storage.read();
    } catch {
      stored = undefined;
    }
    if (attempt !== generation) return;
    if (!stored) {
      setState({ status: 'anonymous', expired: false });
      return;
    }

    try {
      const tokens = await repository.refresh(stored);
      if (attempt !== generation) return;
      // The server may have rotated the refresh token, so a retry must not send the old one.
      await persist(tokens);
      const user = await repository.getCurrentUser(tokens.accessToken);
      if (attempt !== generation) return;
      if (user.role === 'unsupported') {
        await storage.clear().catch(() => undefined);
        setState({ status: 'anonymous', expired: false });
        return;
      }
      session = { user: { ...user, role: user.role }, tokens };
      setState({ status: 'authenticated', user: session.user });
    } catch (cause) {
      if (attempt !== generation) return;
      if (cause instanceof SessionError && cause.reason === 'expired') {
        await expire();
        return;
      }
      // Transient failure: the stored tokens stay for a retry or for the next start.
      if (cause instanceof SessionError && (cause.reason === 'network' || cause.reason === 'server')) {
        setState({ status: 'unavailable', reason: cause.reason, retrying: false });
        return;
      }
      setState({ status: 'anonymous', expired: false });
    }
  }

  async function renewSession(): Promise<string | undefined> {
    const current = session;
    if (!current) return undefined;
    const attempt = generation;
    try {
      const tokens = await repository.refresh({ idToken: current.tokens.idToken, refreshToken: current.tokens.refreshToken });
      if (attempt !== generation) return undefined;
      session = { user: current.user, tokens };
      await persist(tokens);
      return tokens.accessToken;
    } catch (cause) {
      if (attempt !== generation) return undefined;
      if (cause instanceof SessionError && cause.reason === 'expired') await expire();
      return undefined;
    }
  }

  const manager: SessionManager = {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    restore() {
      restoring ??= restoreStoredSession();
      return restoring;
    },

    async retryRestore() {
      if (state.status !== 'unavailable' || state.retrying) return;
      setState({ ...state, retrying: true });
      restoring = restoreStoredSession();
      await restoring;
    },

    async establish(next) {
      generation += 1;
      renewing = undefined;
      session = next;
      setState({ status: 'authenticated', user: next.user });
      await persist(next.tokens);
    },

    async getAccessToken() {
      if (!session) return undefined;
      const expiresAt = Date.parse(session.tokens.accessTokenExpiresAt);
      if (Number.isNaN(expiresAt) || expiresAt - now() <= RENEW_BEFORE_EXPIRY_MS) {
        const renewed = await manager.renew();
        return renewed ?? session?.tokens.accessToken;
      }
      return session.tokens.accessToken;
    },

    renew() {
      if (!renewing) {
        const pending = renewSession().finally(() => {
          if (renewing === pending) renewing = undefined;
        });
        renewing = pending;
      }
      return renewing;
    },

    acknowledgeExpiry() {
      if (state.status === 'anonymous' && state.expired) setState({ status: 'anonymous', expired: false });
    },

    async signOut() {
      generation += 1;
      const attempt = generation;
      renewing = undefined;
      const current = session;
      if (current) {
        try {
          await repository.revoke({ idToken: current.tokens.idToken, refreshToken: current.tokens.refreshToken });
        } catch {
          // The local sign-out never depends on the server (ADR-002).
        }
      }
      if (attempt !== generation) return;
      session = undefined;
      try {
        await storage.clear();
      } catch {
        // Nothing else can be done; the tokens are no longer used in memory.
      }
      if (attempt !== generation) return;
      setState({ status: 'anonymous', expired: false });
    },
  };

  return manager;
}
