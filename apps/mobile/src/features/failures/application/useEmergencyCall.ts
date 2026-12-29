import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';

/** National emergency line of Colombia. */
const EMERGENCY_LINE_URL = 'tel:123';

/**
 * Opens the phone app with the 123 emergency line; the person confirms the
 * call there. `failed` is true when the device cannot open it (for example, a
 * tablet without a phone app), so the screen can say how to call instead.
 */
export function useEmergencyCall() {
  const [failed, setFailed] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const call = useCallback(async () => {
    setFailed(false);
    try {
      await Linking.openURL(EMERGENCY_LINE_URL);
    } catch {
      if (mounted.current) setFailed(true);
    }
  }, []);

  return { call, failed };
}
