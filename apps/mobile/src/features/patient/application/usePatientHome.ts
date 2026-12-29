import { useCallback, useEffect, useRef, useState } from 'react';
import type { LocationRepository } from './ports/LocationRepository';
import type { MedicalProfileRepository } from './ports/MedicalProfileRepository';
import type { LoadState } from './state/LoadState';

const LOADING = { status: 'loading' } as const;

/**
 * Runs `load` on mount and whenever it changes. Only the latest attempt
 * updates the state; answers after unmount or after `load` changes are ignored.
 */
function useLoad<T>(load: () => Promise<T>) {
  const [current, setCurrent] = useState<{ load: () => Promise<T>; state: LoadState<T> }>({ load, state: LOADING });
  const latestRequest = useRef(0);

  const start = useCallback(() => {
    const request = ++latestRequest.current;
    const settle = (state: LoadState<T>) => {
      if (request === latestRequest.current) setCurrent({ load, state });
    };
    load().then((data) => settle({ status: 'success', data }), () => settle({ status: 'error' }));
  }, [load]);

  useEffect(() => {
    start();
    return () => {
      latestRequest.current += 1;
    };
  }, [start]);

  const retry = useCallback(() => {
    setCurrent({ load, state: LOADING });
    start();
  }, [load, start]);

  return { state: current.load === load ? current.state : LOADING, retry };
}

/**
 * Data of the patient home. Location and medical profile load and fail
 * separately, so neither delays or hides the other, nor the way to get help.
 */
export function usePatientHome(locationRepository: LocationRepository, medicalProfileRepository: MedicalProfileRepository) {
  const location = useLoad(useCallback(() => locationRepository.getCurrentLocation(), [locationRepository]));
  const medicalProfile = useLoad(useCallback(() => medicalProfileRepository.getMedicalProfile(), [medicalProfileRepository]));

  return {
    location: location.state,
    medicalProfile: medicalProfile.state,
    retryLocation: location.retry,
    retryMedicalProfile: medicalProfile.retry,
  };
}
