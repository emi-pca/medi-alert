import type { ConsentRepository } from '../application/ports/ConsentRepository';

/**
 * Simulated `POST /consents`, which the Backend does not have yet (MAB-7). It
 * plays the server, so it sets the date and time; nothing is stored or sent.
 */
export function createConsentStaticRepository(serverNow: () => Date = () => new Date()): ConsentRepository {
  let registered = 0;

  return {
    async accept(version) {
      registered += 1;
      return { id: `static-consent-${registered}`, version, acceptedAt: serverNow().toISOString() };
    },
  };
}

export const consentStaticRepository = createConsentStaticRepository();
