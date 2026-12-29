import { useCallback, useEffect, useRef, useState } from 'react';
import { ConsentError } from './models/ConsentError';
import type { ConsentRepository } from './ports/ConsentRepository';
import type { ConsentState } from './state/ConsentState';

const REQUIRED: ConsentState = { status: 'required' };

/**
 * Asks for the consent to a version of the notice. The answer lives in memory
 * and nothing is sent until the person accepts. A new version or repository
 * asks again; answers that arrive after that, or after unmount, are ignored.
 */
export function useConsent(repository: ConsentRepository, version: string) {
  const [current, setCurrent] = useState<{ repository: ConsentRepository; version: string; state: ConsentState }>({ repository, version, state: REQUIRED });
  /** Attempt in progress; `undefined` when none is. */
  const attempt = useRef<symbol | undefined>(undefined);

  useEffect(() => () => {
    attempt.current = undefined;
  }, [repository, version]);

  const accept = useCallback(async () => {
    if (attempt.current) return;
    const own = Symbol('consent');
    attempt.current = own;
    setCurrent({ repository, version, state: { status: 'submitting' } });

    let next: ConsentState;
    try {
      next = { status: 'accepted', consent: await repository.accept(version) };
    } catch (cause) {
      next = { status: 'error', reason: cause instanceof ConsentError ? cause.reason : 'unknown' };
    }

    if (attempt.current !== own) return;
    attempt.current = undefined;
    setCurrent({ repository, version, state: next });
  }, [repository, version]);

  const decline = useCallback(() => {
    if (!attempt.current) setCurrent({ repository, version, state: { status: 'declined' } });
  }, [repository, version]);

  /** Goes back to the notice after declining. */
  const review = useCallback(() => {
    if (!attempt.current) setCurrent({ repository, version, state: REQUIRED });
  }, [repository, version]);

  const state = current.repository === repository && current.version === version ? current.state : REQUIRED;

  return { state, accept, decline, review };
}
