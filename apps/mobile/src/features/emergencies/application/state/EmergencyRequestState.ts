import type { CreatedEmergency, EmergencyRequest } from '../models/EmergencyModels';
import type { EmergencyRequestFailureReason } from '../models/EmergencyRequestError';

export type EmergencyRequestState =
  | { status: 'idle' }
  | { status: 'sending'; request: EmergencyRequest }
  | { status: 'failed'; reason: EmergencyRequestFailureReason; retrying: boolean }
  | { status: 'sent'; emergency: CreatedEmergency };
