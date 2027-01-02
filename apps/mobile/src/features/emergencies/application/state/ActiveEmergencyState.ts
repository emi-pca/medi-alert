import type { ActiveEmergency } from '../models/EmergencyModels';
import type { EmergencyRequestFailureReason } from '../models/EmergencyRequestError';

export type ActiveEmergencyState =
  | { status: 'loading' }
  /** It was never loaded, so it is unknown whether there is one. */
  | { status: 'unavailable'; reason: EmergencyRequestFailureReason }
  | { status: 'none' }
  /** `outdated` when the last update failed; the previous data is kept. */
  | { status: 'active'; emergency: ActiveEmergency; outdated: boolean };
