import type { CreatedEmergency, EmergencyRequest } from '../models/EmergencyModels';

export interface EmergencyRepository {
  /**
   * Sends a request for help. `requestId` identifies it across retries: sending
   * the same one again returns the emergency already created, never another.
   * Rejects with `EmergencyRequestError`.
   */
  createEmergency(request: EmergencyRequest, requestId: string): Promise<CreatedEmergency>;
}
