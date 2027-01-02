import type { ActiveEmergency, CreatedEmergency, EmergencyRequest } from '../models/EmergencyModels';

/** Every operation rejects with `EmergencyRequestError`. */
export interface EmergencyRepository {
  /**
   * Sends a request for help. `requestId` identifies it across retries: sending
   * the same one again returns the emergency already created, never another.
   */
  createEmergency(request: EmergencyRequest, requestId: string): Promise<CreatedEmergency>;
  /** Resolves with `undefined` when the person has no emergency in progress. */
  getActiveEmergency(): Promise<ActiveEmergency | undefined>;
  /** Cancelling again an emergency that is already cancelled succeeds. */
  cancelEmergency(id: string): Promise<void>;
}
