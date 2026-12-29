import type { MedicalProfileRepository } from '../application/ports/MedicalProfileRepository';

/** Simulated `GET /patients/me/medical-profile` with fictitious data, until the Backend delivers it (MAB-7). */
export const medicalProfileStaticRepository: MedicalProfileRepository = {
  async getMedicalProfile() {
    return { bloodType: 'O+', conditions: ['Condición de prueba'], allergies: [] };
  },
};
