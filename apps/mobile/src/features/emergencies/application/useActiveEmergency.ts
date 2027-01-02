import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { EmergencyRequestError } from './models/EmergencyRequestError';
import type { EmergencyRepository } from './ports/EmergencyRepository';
import type { ActiveEmergencyState } from './state/ActiveEmergencyState';

export const UPDATE_INTERVAL_MS = 5_000;
/** After this time searching, the person sees that every paramedic is busy. */
export const SEARCH_WAIT_MS = 60_000;

const LOADING: ActiveEmergencyState = { status: 'loading' };

/**
 * Emergency in progress, updated every few seconds while the app is open and
 * as soon as the person comes back to it. A failed update keeps the previous
 * data and the next one runs anyway; without an emergency there is nothing to
 * update. Only the latest answer counts; those that
 * arrive after unmount or after replacing the repository are ignored.
 */
export function useActiveEmergency(repository: EmergencyRepository) {
  const [current, setCurrent] = useState<{ repository: EmergencyRepository; state: ActiveEmergencyState }>({ repository, state: LOADING });
  const updateNow = useRef<() => void>(() => undefined);

  useEffect(() => {
    let latest = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      latest += 1;
      clearTimeout(timer);
    };
    const update = async () => {
      stop();
      const own = latest;
      let finished = false;
      let settle: (previous: ActiveEmergencyState) => ActiveEmergencyState;
      try {
        const emergency = await repository.getActiveEmergency();
        finished = !emergency;
        settle = () => (emergency ? { status: 'active', emergency, outdated: false } : { status: 'none' });
      } catch (cause) {
        const reason = cause instanceof EmergencyRequestError ? cause.reason : 'unknown';
        settle = (previous) => (previous.status === 'active' ? { ...previous, outdated: true } : { status: 'unavailable', reason });
      }
      if (own !== latest) return;
      setCurrent((previous) => ({ repository, state: settle(previous.repository === repository ? previous.state : LOADING) }));
      if (!finished) timer = setTimeout(() => void update(), UPDATE_INTERVAL_MS);
    };

    updateNow.current = () => void update();
    void update();
    let leftApp = false;
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'background') {
        leftApp = true;
        stop();
      } else if (status === 'active' && leftApp) {
        leftApp = false;
        void update();
      }
    });
    return () => {
      stop();
      subscription.remove();
    };
  }, [repository]);

  const retry = useCallback(() => {
    setCurrent({ repository, state: LOADING });
    updateNow.current();
  }, [repository]);

  const state = current.repository === repository ? current.state : LOADING;
  const wait = useSearchWait(state.status === 'active' ? state.emergency.id : undefined);

  return { state, retry, ...wait };
}

/**
 * Measured on the device since it first saw the emergency: the clocks of the
 * server and the phone may differ, and an error there would hide the 123 line.
 */
function useSearchWait(emergencyId: string | undefined) {
  const [round, setRound] = useState(0);
  const [expired, setExpired] = useState<string>();
  const wait = emergencyId && `${emergencyId}:${round}`;

  useEffect(() => {
    if (!wait) return undefined;
    const timer = setTimeout(() => setExpired(wait), SEARCH_WAIT_MS);
    return () => clearTimeout(timer);
  }, [wait]);

  const keepWaiting = useCallback(() => setRound((previous) => previous + 1), []);

  return { overdue: wait !== undefined && expired === wait, keepWaiting };
}
