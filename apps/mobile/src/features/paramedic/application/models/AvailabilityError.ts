/** Why the availability could not be read or changed. */
export type AvailabilityFailureReason = 'network' | 'server' | 'unknown';

/** Failure to read or change the availability. The original cause is kept but never shown. */
export class AvailabilityError extends Error {
  override readonly name = 'AvailabilityError';

  constructor(readonly reason: AvailabilityFailureReason, options?: { cause?: unknown }) {
    super(`Availability failed: ${reason}`, options);
  }
}
