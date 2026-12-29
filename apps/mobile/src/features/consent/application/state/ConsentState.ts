import type { ConsentFailureReason } from '../models/ConsentError';
import type { ConsentRecord } from '../models/ConsentModels';

/** Only `accepted` allows collecting data, and only the server's confirmation leads to it. */
export type ConsentState =
  | { status: 'required' }
  | { status: 'submitting' }
  | { status: 'error'; reason: ConsentFailureReason }
  | { status: 'declined' }
  | { status: 'accepted'; consent: ConsentRecord };
