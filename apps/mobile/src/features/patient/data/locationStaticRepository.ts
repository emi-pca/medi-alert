import type { LocationRepository } from '../application/ports/LocationRepository';

/** Simulated location. The address says so, because the person sees it; the device location arrives with MAF-23. */
export const locationStaticRepository: LocationRepository = {
  async getCurrentLocation() {
    return { address: 'Calle 1 #2-3 (de prueba)', accuracyMeters: 8 };
  },
};
