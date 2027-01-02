/** Why a request for help could not be sent. */
export type EmergencyRequestFailureReason = 'network' | 'server' | 'unknown';

/** Failure to send a request for help. The original cause is kept but never shown. */
export class EmergencyRequestError extends Error {
  override readonly name = 'EmergencyRequestError';

  constructor(readonly reason: EmergencyRequestFailureReason, options?: { cause?: unknown }) {
    super(`Emergency request failed: ${reason}`, options);
  }
}
