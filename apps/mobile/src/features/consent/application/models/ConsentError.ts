/** Why an acceptance could not be registered. */
export type ConsentFailureReason = 'network' | 'server' | 'unknown';

/** Failure to register an acceptance. The original cause is kept but never shown. */
export class ConsentError extends Error {
  override readonly name = 'ConsentError';

  constructor(readonly reason: ConsentFailureReason, options?: { cause?: unknown }) {
    super(`Consent registration failed: ${reason}`, options);
  }
}
