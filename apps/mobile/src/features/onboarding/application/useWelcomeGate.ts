import { useCallback, useEffect, useState } from 'react';
import type { WelcomePreferenceRepository } from './ports/WelcomePreferenceRepository';

/** `checking` while the preference is read, `show` on first use, `skip` once the welcome was seen. */
export type WelcomeGateStatus = 'checking' | 'show' | 'skip';

/**
 * Decides whether the welcome screen is shown. A failed read shows the welcome,
 * so a storage error never hides it on first use. Replacing the repository
 * checks again; completions after unmount or replacement are ignored.
 */
export function useWelcomeGate(repository: WelcomePreferenceRepository) {
  const [result, setResult] = useState<{ repository: WelcomePreferenceRepository; status: WelcomeGateStatus } | undefined>();

  useEffect(() => {
    let active = true;

    repository.hasSeenWelcome().then(
      (seen) => { if (active) setResult({ repository, status: seen ? 'skip' : 'show' }); },
      () => { if (active) setResult({ repository, status: 'show' }); },
    );

    return () => {
      active = false;
    };
  }, [repository]);

  /** Records the welcome as seen. A failed write is ignored: the person keeps navigating and sees the welcome again next time. */
  const markSeen = useCallback(async () => {
    try {
      await repository.markWelcomeSeen();
    } catch {
      // The preference is a convenience; losing it must not block navigation.
    }
  }, [repository]);

  const status: WelcomeGateStatus = result?.repository === repository ? result.status : 'checking';

  return { status, markSeen };
}
