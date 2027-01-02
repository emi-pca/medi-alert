/** Availability of the paramedic with the session. Every operation rejects with `AvailabilityError`. */
export interface AvailabilityRepository {
  getAvailability(): Promise<boolean>;
  /** Resolves once the server has registered the change. */
  updateAvailability(available: boolean): Promise<void>;
}
