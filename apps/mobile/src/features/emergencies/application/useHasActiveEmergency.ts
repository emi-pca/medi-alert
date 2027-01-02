import { useEffect, useState } from 'react';
import type { EmergencyRepository } from './ports/EmergencyRepository';

/**
 * Whether the person already had an emergency in progress when the screen
 * opened. It is `false` until known and when it cannot be known, so asking
 * for help never waits for it.
 */
export function useHasActiveEmergency(repository: EmergencyRepository): boolean {
  const [found, setFound] = useState<EmergencyRepository>();

  useEffect(() => {
    let mounted = true;
    repository.getActiveEmergency().then(
      (emergency) => {
        if (mounted && emergency) setFound(repository);
      },
      () => undefined,
    );
    return () => {
      mounted = false;
    };
  }, [repository]);

  return found === repository;
}
