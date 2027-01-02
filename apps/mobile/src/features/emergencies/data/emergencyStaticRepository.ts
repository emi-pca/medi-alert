import type { CreatedEmergency } from '../application/models/EmergencyModels';
import type { EmergencyRepository } from '../application/ports/EmergencyRepository';

/**
 * Simulated `POST /emergencies`, which the Backend does not have yet (MAB-8).
 * Nobody receives the request. Like the server must do, it answers a repeated
 * `requestId` with the same emergency. The request itself is not kept.
 */
export function createEmergencyStaticRepository(): EmergencyRepository {
  const created = new Map<string, CreatedEmergency>();

  return {
    async createEmergency(_request, requestId) {
      const emergency = created.get(requestId) ?? { id: `static-emergency-${created.size + 1}` };
      created.set(requestId, emergency);
      return emergency;
    },
  };
}

export const emergencyStaticRepository = createEmergencyStaticRepository();
