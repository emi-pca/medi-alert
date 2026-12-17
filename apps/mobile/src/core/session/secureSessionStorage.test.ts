import * as SecureStore from 'expo-secure-store';
import { secureSessionStorage, SESSION_STORAGE_KEYS } from './secureSessionStorage';

jest.mock('expo-secure-store', () => {
  const mockItems = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
    getItemAsync: jest.fn(async (key: string) => mockItems.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => { mockItems.set(key, value); }),
    deleteItemAsync: jest.fn(async (key: string) => { mockItems.delete(key); }),
    mockItems,
  };
});

const mockItems = (SecureStore as unknown as { mockItems: Map<string, string> }).mockItems;
const tokens = { idToken: 'fictitious-id-token', refreshToken: 'fictitious-refresh-token' };

describe('secureSessionStorage', () => {
  beforeEach(() => {
    mockItems.clear();
    jest.clearAllMocks();
  });

  it('has no session until tokens are written', async () => {
    await expect(secureSessionStorage.read()).resolves.toBeUndefined();
  });

  it('writes and reads back only the id and refresh tokens, accessible on this device while unlocked', async () => {
    await secureSessionStorage.write(tokens);

    await expect(secureSessionStorage.read()).resolves.toEqual(tokens);
    expect([...mockItems.keys()].sort()).toEqual([SESSION_STORAGE_KEYS.idToken, SESSION_STORAGE_KEYS.refreshToken]);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(SESSION_STORAGE_KEYS.refreshToken, tokens.refreshToken, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  });

  it('treats a partial session as no session', async () => {
    mockItems.set(SESSION_STORAGE_KEYS.refreshToken, tokens.refreshToken);

    await expect(secureSessionStorage.read()).resolves.toBeUndefined();
  });

  it('clears both tokens', async () => {
    await secureSessionStorage.write(tokens);
    await secureSessionStorage.clear();

    await expect(secureSessionStorage.read()).resolves.toBeUndefined();
    expect(mockItems.size).toBe(0);
  });
});
