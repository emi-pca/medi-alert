import type { PatientLocation } from '../models/PatientHomeModels';

export interface LocationRepository {
  getCurrentLocation(): Promise<PatientLocation>;
}
