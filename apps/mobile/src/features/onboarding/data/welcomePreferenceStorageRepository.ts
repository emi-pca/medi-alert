import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WelcomePreferenceRepository } from '../application/ports/WelcomePreferenceRepository';

/** The only value stored: a flag with no personal data. */
export const WELCOME_SEEN_KEY = 'medialert.onboarding.welcomeSeen';
const WELCOME_SEEN_VALUE = '1';

export const welcomePreferenceStorageRepository: WelcomePreferenceRepository = {
  async hasSeenWelcome() {
    return (await AsyncStorage.getItem(WELCOME_SEEN_KEY)) === WELCOME_SEEN_VALUE;
  },
  async markWelcomeSeen() {
    await AsyncStorage.setItem(WELCOME_SEEN_KEY, WELCOME_SEEN_VALUE);
  },
};
