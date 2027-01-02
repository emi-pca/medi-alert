import type { AvailabilityFailureReason } from '../models/AvailabilityError';

export type AvailabilityState =
  | { status: 'loading' }
  | { status: 'loadFailed'; reason: AvailabilityFailureReason }
  | {
      status: 'ready';
      /** While `saving`, the value asked for; otherwise, the one the server has. */
      available: boolean;
      saving: boolean;
      /** Why the last change was undone. */
      failure?: AvailabilityFailureReason;
    };
