import type { ActiveEmergency, CreatedEmergency } from '../application/models/EmergencyModels';
import type { EmergencyRepository } from '../application/ports/EmergencyRepository';

/**
 * Simulated `POST /emergencies`, `GET /emergencies/active` and
 * `POST /emergencies/:id/cancel`, which the Backend does not have yet (MAB-8).
 * Nobody receives the request and no paramedic is ever assigned. Like the
 * server must do, it keeps a single emergency per `requestId` and a single
 * active one. Everything lives in memory, without the coordinates, and is lost
 * when the app closes.
 */
export function createEmergencyStaticRepository(serverNow: () => Date = () => new Date()): EmergencyRepository {
  const created = new Map<string, CreatedEmergency>();
  let total = 0;
  let active: ActiveEmergency | undefined;

  return {
    async createEmergency({ type, location }, requestId) {
      const repeated = created.get(requestId);
      if (repeated) return repeated;
      if (!active) {
        total += 1;
        active = {
          id: `static-emergency-${total}`,
          code: `E-${String(total).padStart(4, '0')}`,
          status: 'searching',
          requestedAt: serverNow().toISOString(),
          type,
          address: location.address,
        };
      }
      const emergency = { id: active.id };
      created.set(requestId, emergency);
      return emergency;
    },

    async getActiveEmergency() {
      return active && { ...active };
    },

    async cancelEmergency(id) {
      if (active?.id === id) active = undefined;
    },
  };
}

export const emergencyStaticRepository = createEmergencyStaticRepository();
