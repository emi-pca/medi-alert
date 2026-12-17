/** Long-lived tokens kept on the device (ADR-002). The access token is never stored. */
export type StoredSessionTokens = {
  idToken: string;
  refreshToken: string;
};

/** Persistence of the session tokens. Implementations never log their values. */
export interface SessionStorage {
  /** Returns the stored tokens, or `undefined` when there is no complete session. */
  read(): Promise<StoredSessionTokens | undefined>;
  write(tokens: StoredSessionTokens): Promise<void>;
  clear(): Promise<void>;
}
