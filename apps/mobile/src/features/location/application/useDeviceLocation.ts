import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { LocationAccess } from './models/LocationModels';
import type { LocationRepository } from './ports/LocationRepository';
import type { LocationState } from './state/LocationState';
import { withTimeout } from './withTimeout';

/** After this time the person sees that the location was not found, and can retry. */
export const LOCATION_TIMEOUT_MS = 15_000;

export type DeviceLocationControls = {
  state: LocationState;
  /** Shows the system question. Explain first what the location is for. */
  requestPermission: () => Promise<void>;
  enableServices: () => Promise<void>;
  openAppSettings: () => Promise<void>;
  retry: () => Promise<void>;
};

const CHECKING: LocationState = { status: 'checking' };

const blockedStates: Record<Exclude<LocationAccess, 'granted'>, LocationState> = {
  undetermined: { status: 'permissionNeeded' },
  denied: { status: 'permissionDenied' },
  servicesOff: { status: 'servicesOff' },
};

/**
 * Location of the device and everything that can prevent it. It never asks for
 * the permission on its own, and checks again when the person comes back to
 * the app, because they may have changed the settings or moved. Only the
 * latest attempt updates the state; answers after unmount are ignored.
 */
export function useDeviceLocation(repository: LocationRepository): DeviceLocationControls {
  const [current, setCurrent] = useState<{ repository: LocationRepository; state: LocationState }>({ repository, state: CHECKING });
  const latestAttempt = useRef(0);
  const systemDialogOpen = useRef(false);

  const locate = useCallback(async (readAccess: () => Promise<LocationAccess>) => {
    const attempt = ++latestAttempt.current;
    const update = (state: LocationState) => {
      if (attempt !== latestAttempt.current) return;
      setCurrent((previous) => {
        // Android can ask again after a first refusal, but the person just said no: keep showing it.
        const refused = previous.repository === repository && previous.state.status === 'permissionDenied';
        return refused && state.status === 'permissionNeeded' ? previous : { repository, state };
      });
    };
    try {
      const access = await readAccess();
      if (access !== 'granted') return update(blockedStates[access]);
      update({ status: 'locating' });
      update({ status: 'ready', location: await withTimeout(repository.getCurrentLocation(), LOCATION_TIMEOUT_MS) });
    } catch {
      update({ status: 'notFound' });
    }
  }, [repository]);

  const check = useCallback(() => locate(() => repository.getAccess()), [locate, repository]);

  useEffect(() => {
    void check();
    let leftApp = false;
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'background') leftApp = true;
      if (status !== 'active' || !leftApp) return;
      leftApp = false;
      if (!systemDialogOpen.current) void check();
    });
    return () => {
      latestAttempt.current += 1;
      subscription.remove();
    };
  }, [check]);

  /** Android reports its own dialogs as leaving the app; their answer is what counts. */
  const duringSystemDialog = useCallback(async <T>(open: () => Promise<T>) => {
    systemDialogOpen.current = true;
    try {
      return await open();
    } finally {
      systemDialogOpen.current = false;
    }
  }, []);

  const requestPermission = useCallback(
    () => locate(() => duringSystemDialog(() => repository.requestPermission())),
    [duringSystemDialog, locate, repository],
  );

  const enableServices = useCallback(async () => {
    // Declining rejects; the check below then finds the GPS still off.
    await duringSystemDialog(() => repository.enableServices()).catch(() => undefined);
    await check();
  }, [check, duringSystemDialog, repository]);

  const openAppSettings = useCallback(async () => {
    // The screen already says the path, so the person can still get there.
    await repository.openAppSettings().catch(() => undefined);
  }, [repository]);

  return {
    state: current.repository === repository ? current.state : CHECKING,
    requestPermission,
    enableServices,
    openAppSettings,
    retry: check,
  };
}
