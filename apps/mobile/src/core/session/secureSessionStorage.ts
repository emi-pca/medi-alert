import * as SecureStore from 'expo-secure-store';
import type { SessionStorage, StoredSessionTokens } from './SessionStorage';

export const SESSION_STORAGE_KEYS = {
  idToken: 'medialert.session.idToken',
  refreshToken: 'medialert.session.refreshToken',
} as const;

const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

/**
 * Session tokens in the Keychain (iOS) or the Keystore (Android), readable
 * only while the device is unlocked and never migrated to another device.
 * Not available on the web: the composition root uses the in-memory storage there.
 */
export const secureSessionStorage: SessionStorage = {
  async read() {
    const [idToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(SESSION_STORAGE_KEYS.idToken, options),
      SecureStore.getItemAsync(SESSION_STORAGE_KEYS.refreshToken, options),
    ]);
    return idToken && refreshToken ? { idToken, refreshToken } : undefined;
  },

  async write({ idToken, refreshToken }: StoredSessionTokens) {
    await SecureStore.setItemAsync(SESSION_STORAGE_KEYS.idToken, idToken, options);
    await SecureStore.setItemAsync(SESSION_STORAGE_KEYS.refreshToken, refreshToken, options);
  },

  async clear() {
    await Promise.all([
      SecureStore.deleteItemAsync(SESSION_STORAGE_KEYS.idToken, options),
      SecureStore.deleteItemAsync(SESSION_STORAGE_KEYS.refreshToken, options),
    ]);
  },
};
