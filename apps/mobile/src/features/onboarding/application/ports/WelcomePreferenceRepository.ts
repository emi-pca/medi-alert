/** Local preference that records whether the welcome screen was already seen on this device. */
export interface WelcomePreferenceRepository {
  hasSeenWelcome(): Promise<boolean>;
  markWelcomeSeen(): Promise<void>;
}
