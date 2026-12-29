import { createContext, useContext, useEffect, useSyncExternalStore, type PropsWithChildren } from 'react';
import type { SessionManager } from '@/features/authentication';

const SessionContext = createContext<SessionManager | undefined>(undefined);

export type SessionProviderProps = PropsWithChildren<{ manager: SessionManager }>;

/** Shares the session (ADR-002) and restores a stored one when the app starts. */
export function SessionProvider({ manager, children }: SessionProviderProps) {
  useEffect(() => {
    void manager.restore();
  }, [manager]);

  return <SessionContext.Provider value={manager}>{children}</SessionContext.Provider>;
}

/** Current session state and the actions the screens need. */
export function useSession() {
  const manager = useContext(SessionContext);
  if (!manager) throw new Error('useSession must be used inside SessionProvider.');
  const state = useSyncExternalStore(manager.subscribe, manager.getState, manager.getState);
  return {
    state,
    retryRestore: manager.retryRestore,
    establish: manager.establish,
    acknowledgeExpiry: manager.acknowledgeExpiry,
    signOut: manager.signOut,
  };
}
