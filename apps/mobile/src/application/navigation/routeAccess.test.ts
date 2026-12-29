import type { AuthenticatedUser, SessionState } from '@/features/authentication';
import { routeAccess } from './routeAccess';

const user = (role: AuthenticatedUser['role']): AuthenticatedUser => ({ id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role });

describe('routeAccess', () => {
  it.each<[string, SessionState, ReturnType<typeof routeAccess>]>([
    ['restoring', { status: 'restoring' }, { public: true, patient: false, paramedic: false }],
    ['unavailable', { status: 'unavailable', reason: 'network', retrying: false }, { public: true, patient: false, paramedic: false }],
    ['anonymous', { status: 'anonymous', expired: false }, { public: true, patient: false, paramedic: false }],
    ['expired', { status: 'anonymous', expired: true }, { public: true, patient: false, paramedic: false }],
    ['a patient', { status: 'authenticated', user: user('patient') }, { public: false, patient: true, paramedic: false }],
    ['a paramedic', { status: 'authenticated', user: user('paramedic') }, { public: false, patient: false, paramedic: true }],
  ])('opens only the groups of %s', (_, state, expected) => {
    expect(routeAccess(state)).toEqual(expected);
  });
});
