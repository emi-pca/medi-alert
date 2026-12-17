import type { SessionStorage, StoredSessionTokens } from './SessionStorage';

/**
 * Session storage that lives only while the app runs. Used on the web, where
 * SecureStore is not available (ADR-002), and as a test double.
 */
export function createInMemorySessionStorage(initial?: StoredSessionTokens): SessionStorage {
  let tokens = initial && { ...initial };
  return {
    async read() {
      return tokens && { ...tokens };
    },
    async write(next) {
      tokens = { ...next };
    },
    async clear() {
      tokens = undefined;
    },
  };
}
