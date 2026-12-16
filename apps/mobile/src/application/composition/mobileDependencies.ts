import { homeStaticRepository } from '@/features/home/data/homeStaticRepository';
import type { HomeRepository } from '@/features/home/application/ports/HomeRepository';
import { welcomePreferenceStorageRepository } from '@/features/onboarding/data/welcomePreferenceStorageRepository';
import type { WelcomePreferenceRepository } from '@/features/onboarding';

/** Composition boundary: replace this adapter when the remote data source is introduced. */
export const mobileDependencies: {
  homeRepository: HomeRepository;
  welcomePreferenceRepository: WelcomePreferenceRepository;
} = {
  homeRepository: homeStaticRepository,
  welcomePreferenceRepository: welcomePreferenceStorageRepository,
};
