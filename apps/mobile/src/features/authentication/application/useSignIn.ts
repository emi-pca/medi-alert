import { useCallback, useEffect, useRef, useState } from 'react';
import type { AccessRole, SignInCredentials, SignedInAccount } from './models/AuthModels';
import { SignInError } from './models/SignInError';
import type { AuthRepository } from './ports/AuthRepository';
import type { SignInState } from './state/SignInState';

const IDLE: SignInState = { status: 'idle' };

/** The role of the session is the one the server reports, never the one selected (ADR-003). */
function evaluateAccount(selectedRole: AccessRole, { user, tokens }: SignedInAccount): SignInState {
  if (user.role === 'unsupported') return { status: 'error', reason: 'roleNotSupported' };
  if (user.role !== selectedRole) return { status: 'error', reason: 'roleMismatch' };
  return { status: 'success', session: { user: { ...user, role: user.role }, tokens } };
}

/**
 * Signs in through the injected repository. Only the latest attempt updates
 * the state; completions after unmount or after the repository is replaced
 * are ignored, and a replaced repository starts again from `idle`.
 */
export function useSignIn(repository: AuthRepository) {
  const [current, setCurrent] = useState<{ repository: AuthRepository; state: SignInState }>({ repository, state: IDLE });
  const latestRequest = useRef(0);
  const lastCredentials = useRef<SignInCredentials | undefined>(undefined);

  useEffect(() => () => {
    latestRequest.current += 1;
  }, [repository]);

  const submit = useCallback(async (credentials: SignInCredentials) => {
    const request = ++latestRequest.current;
    lastCredentials.current = credentials;
    setCurrent({ repository, state: { status: 'submitting' } });

    let next: SignInState;
    try {
      next = evaluateAccount(credentials.role, await repository.signIn(credentials));
    } catch (cause) {
      next = { status: 'error', reason: cause instanceof SignInError ? cause.reason : 'unknown' };
    }

    if (request === latestRequest.current) setCurrent({ repository, state: next });
  }, [repository]);

  /** Repeats the last attempt with the same credentials. */
  const retry = useCallback(async () => {
    if (lastCredentials.current) await submit(lastCredentials.current);
  }, [submit]);

  /** Clears a failure, for example when the person edits the form. */
  const dismissError = useCallback(() => {
    setCurrent((previous) => (previous.state.status === 'error' ? { repository: previous.repository, state: IDLE } : previous));
  }, []);

  const state = current.repository === repository ? current.state : IDLE;

  return { state, submit, retry, dismissError };
}
