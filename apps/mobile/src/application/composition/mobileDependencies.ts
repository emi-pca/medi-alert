import { randomUUID } from 'expo-crypto';
import { Platform } from 'react-native';
import { createHttpClient, type HttpClient } from '@/core/http';
import { createInMemorySessionStorage, secureSessionStorage } from '@/core/session';
import { authStaticRepository } from '@/features/authentication/data/authStaticRepository';
import { sessionStaticRepository } from '@/features/authentication/data/sessionStaticRepository';
import { createSessionManager, type AuthRepository, type SessionManager } from '@/features/authentication';
import type { ConsentRepository } from '@/features/consent';
import { consentStaticRepository } from '@/features/consent/data/consentStaticRepository';
import type { EmergencyRepository } from '@/features/emergencies';
import { emergencyStaticRepository } from '@/features/emergencies/data/emergencyStaticRepository';
import { welcomePreferenceStorageRepository } from '@/features/onboarding/data/welcomePreferenceStorageRepository';
import type { LocationRepository } from '@/features/location';
import { locationDeviceRepository } from '@/features/location/data/locationDeviceRepository';
import type { AvailabilityRepository } from '@/features/paramedic';
import { availabilityStaticRepository } from '@/features/paramedic/data/availabilityStaticRepository';
import type { MedicalProfileRepository } from '@/features/patient';
import { medicalProfileStaticRepository } from '@/features/patient/data/medicalProfileStaticRepository';
import type { WelcomePreferenceRepository } from '@/features/onboarding';
import { resolveApiBaseUrl } from './apiConfig';

/**
 * Session (ADR-002). SecureStore does not exist on the web, so the session
 * lives in memory there and is lost on reload. Renewal uses the simulated
 * repository until MAF-58.
 */
const sessionManager = createSessionManager({
  storage: Platform.OS === 'web' ? createInMemorySessionStorage() : secureSessionStorage,
  repository: sessionStaticRepository,
});

/**
 * HTTP client for the API (ADR-001). `EXPO_PUBLIC_API_URL` must be read with
 * this exact expression so Expo inlines it into the bundle. Requests carry the
 * session access token, renewed ahead of expiry or after a `401`. Its first
 * consumers are the HTTP repositories of MAF-58; until then, sign-in and
 * renewal use the simulated repositories.
 */
const httpClient = createHttpClient({
  baseUrl: resolveApiBaseUrl(process.env.EXPO_PUBLIC_API_URL),
  getAccessToken: () => sessionManager.getAccessToken(),
  onUnauthorized: () => sessionManager.renew(),
});

/** Composition boundary: replace these adapters when the remote data sources are introduced. */
export const mobileDependencies: {
  httpClient: HttpClient;
  sessionManager: SessionManager;
  authRepository: AuthRepository;
  availabilityRepository: AvailabilityRepository;
  consentRepository: ConsentRepository;
  /** Identifies a request across its retries, so the server creates a single emergency. */
  createRequestId: () => string;
  emergencyRepository: EmergencyRepository;
  locationRepository: LocationRepository;
  medicalProfileRepository: MedicalProfileRepository;
  welcomePreferenceRepository: WelcomePreferenceRepository;
} = {
  httpClient,
  sessionManager,
  authRepository: authStaticRepository,
  availabilityRepository: availabilityStaticRepository,
  consentRepository: consentStaticRepository,
  createRequestId: randomUUID,
  emergencyRepository: emergencyStaticRepository,
  locationRepository: locationDeviceRepository,
  medicalProfileRepository: medicalProfileStaticRepository,
  welcomePreferenceRepository: welcomePreferenceStorageRepository,
};
