import type { ConsentRecord } from '../models/ConsentModels';

export interface ConsentRepository {
  /** Registers the acceptance of a notice version. Rejects with a `ConsentError`. */
  accept(version: string): Promise<ConsentRecord>;
}
