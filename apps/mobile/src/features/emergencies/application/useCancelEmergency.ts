import { useCallback, useEffect, useRef, useState } from 'react';
import type { EmergencyRepository } from './ports/EmergencyRepository';
import type { CancellationState } from './state/CancellationState';

/**
 * Cancels an emergency from any state before the paramedic arrives. It counts
 * as cancelled only once the server confirms it, and runs one attempt at a
 * time. Answers after unmount or after replacing the repository are ignored.
 */
export function useCancelEmergency(repository: EmergencyRepository) {
  const [current, setCurrent] = useState<{ repository: EmergencyRepository; state: CancellationState }>({ repository, state: 'idle' });
  const attempt = useRef<symbol | undefined>(undefined);

  useEffect(() => () => {
    attempt.current = undefined;
  }, [repository]);

  const cancel = useCallback(async (emergencyId: string) => {
    if (attempt.current) return;
    const own = Symbol('cancellation');
    attempt.current = own;
    setCurrent({ repository, state: 'cancelling' });

    let next: CancellationState = 'cancelled';
    try {
      await repository.cancelEmergency(emergencyId);
    } catch {
      next = 'failed';
    }

    if (attempt.current !== own) return;
    attempt.current = undefined;
    setCurrent({ repository, state: next });
  }, [repository]);

  /** Asks again, for example after a failure. An attempt in progress is not interrupted. */
  const reset = useCallback(() => {
    if (!attempt.current) setCurrent({ repository, state: 'idle' });
  }, [repository]);

  return { state: current.repository === repository ? current.state : 'idle', cancel, reset };
}
