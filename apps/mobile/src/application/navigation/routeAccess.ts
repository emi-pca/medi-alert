import type { SessionState } from '@/features/authentication';

/** Route groups of `app/` that the current session may open (ADR-003). */
export type RouteGroupAccess = {
  public: boolean;
  patient: boolean;
  paramedic: boolean;
};

/**
 * Without a session only the public group exists; with one, only the group of
 * the role the server returned. While a session is restored, or could not be,
 * the public group stays mounted under the cover of `SessionGate`.
 */
export function routeAccess(state: SessionState): RouteGroupAccess {
  const role = state.status === 'authenticated' ? state.user.role : undefined;
  return { public: role === undefined, patient: role === 'patient', paramedic: role === 'paramedic' };
}
