import { createHttpClient, type HttpClient } from '@/core/http';
import { authStaticRepository } from '@/features/authentication/data/authStaticRepository';
import type { AuthRepository } from '@/features/authentication';
import { homeStaticRepository } from '@/features/home/data/homeStaticRepository';
import type { HomeRepository } from '@/features/home/application/ports/HomeRepository';
import { welcomePreferenceStorageRepository } from '@/features/onboarding/data/welcomePreferenceStorageRepository';
import type { WelcomePreferenceRepository } from '@/features/onboarding';
import { resolveApiBaseUrl } from './apiConfig';

/**
 * HTTP client for the API (ADR-001). `EXPO_PUBLIC_API_URL` must be read with
 * this exact expression so Expo inlines it into the bundle. Its first
 * consumer is the HTTP sign-in repository (MAF-58); until then, sign-in uses
 * the simulated repository.
 */
const httpClient = createHttpClient({ baseUrl: resolveApiBaseUrl(process.env.EXPO_PUBLIC_API_URL) });

/** Composition boundary: replace these adapters when the remote data sources are introduced. */
export const mobileDependencies: {
  httpClient: HttpClient;
  authRepository: AuthRepository;
  homeRepository: HomeRepository;
  welcomePreferenceRepository: WelcomePreferenceRepository;
} = {
  httpClient,
  authRepository: authStaticRepository,
  homeRepository: homeStaticRepository,
  welcomePreferenceRepository: welcomePreferenceStorageRepository,
};
