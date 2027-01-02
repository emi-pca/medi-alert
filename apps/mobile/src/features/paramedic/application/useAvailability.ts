import { useCallback, useEffect, useRef, useState } from 'react';
import { AvailabilityError, type AvailabilityFailureReason } from './models/AvailabilityError';
import type { AvailabilityRepository } from './ports/AvailabilityRepository';
import type { AvailabilityState } from './state/AvailabilityState';

const LOADING: AvailabilityState = { status: 'loading' };

function failureReason(cause: unknown): AvailabilityFailureReason {
  return cause instanceof AvailabilityError ? cause.reason : 'unknown';
}

/**
 * Availability of the paramedic. A change shows at once and is undone if the
 * server does not register it. Only one operation runs at a time. Answers after
 * unmount or after replacing the repository are ignored.
 */
export function useAvailability(repository: AvailabilityRepository) {
  const [current, setCurrent] = useState<{ repository: AvailabilityRepository; state: AvailabilityState }>({ repository, state: LOADING });
  const operation = useRef<symbol | undefined>(undefined);
  const state = current.repository === repository ? current.state : LOADING;

  const run = useCallback(async (work: () => Promise<AvailabilityState>, onFailure: (reason: AvailabilityFailureReason) => AvailabilityState) => {
    const own = Symbol('availability');
    operation.current = own;
    const next = await work().catch((cause: unknown) => onFailure(failureReason(cause)));
    if (operation.current !== own) return;
    operation.current = undefined;
    setCurrent({ repository, state: next });
  }, [repository]);

  const load = useCallback(() => run(
    async () => ({ status: 'ready', available: await repository.getAvailability(), saving: false }),
    (reason) => ({ status: 'loadFailed', reason }),
  ), [repository, run]);

  useEffect(() => {
    void load();
    return () => {
      operation.current = undefined;
    };
  }, [load]);

  const retryLoad = useCallback(async () => {
    if (operation.current) return;
    setCurrent({ repository, state: LOADING });
    await load();
  }, [load, repository]);

  const changeAvailability = useCallback(async (available: boolean) => {
    if (operation.current || state.status !== 'ready' || state.available === available) return;
    setCurrent({ repository, state: { status: 'ready', available, saving: true } });
    await run(
      async () => {
        await repository.updateAvailability(available);
        return { status: 'ready', available, saving: false };
      },
      (failure) => ({ status: 'ready', available: !available, saving: false, failure }),
    );
  }, [repository, run, state]);

  return { state, retryLoad, changeAvailability };
}
