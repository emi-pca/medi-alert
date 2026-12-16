import AsyncStorage from '@react-native-async-storage/async-storage';
import { WELCOME_SEEN_KEY, welcomePreferenceStorageRepository } from './welcomePreferenceStorageRepository';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('welcomePreferenceStorageRepository', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('reports the welcome as not seen on first use', async () => {
    await expect(welcomePreferenceStorageRepository.hasSeenWelcome()).resolves.toBe(false);
  });

  it('remembers the welcome as seen after it is marked', async () => {
    await welcomePreferenceStorageRepository.markWelcomeSeen();

    await expect(welcomePreferenceStorageRepository.hasSeenWelcome()).resolves.toBe(true);
  });

  it('stores only a fixed flag, with no personal data', async () => {
    await welcomePreferenceStorageRepository.markWelcomeSeen();

    expect(AsyncStorage.setItem).toHaveBeenCalledTimes(1);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(WELCOME_SEEN_KEY, '1');
    await expect(AsyncStorage.getAllKeys()).resolves.toEqual([WELCOME_SEEN_KEY]);
  });

  it('ignores an unexpected stored value', async () => {
    await AsyncStorage.setItem(WELCOME_SEEN_KEY, 'unexpected');

    await expect(welcomePreferenceStorageRepository.hasSeenWelcome()).resolves.toBe(false);
  });
});
