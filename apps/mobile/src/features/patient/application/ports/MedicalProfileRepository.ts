import type { MedicalProfile } from '../models/PatientHomeModels';

export interface MedicalProfileRepository {
  /** Resolves with `undefined` when the person has not registered a profile. */
  getMedicalProfile(): Promise<MedicalProfile | undefined>;
}
