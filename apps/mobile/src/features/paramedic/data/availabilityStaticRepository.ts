import type { AvailabilityRepository } from '../application/ports/AvailabilityRepository';

/**
 * Simulated `GET` and `PATCH /paramedics/me/availability`, which the Backend
 * does not have yet (MAB-7). The `GET` is not in the agreed contract: without
 * it the app cannot know the availability when it opens. It starts available,
 * like a new paramedic in the Backend, and is lost when the app closes.
 */
export function createAvailabilityStaticRepository(): AvailabilityRepository {
  let registered = true;

  return {
    async getAvailability() {
      return registered;
    },

    async updateAvailability(available) {
      registered = available;
    },
  };
}

export const availabilityStaticRepository = createAvailabilityStaticRepository();
