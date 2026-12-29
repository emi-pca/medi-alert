import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Text } from 'react-native';
import type { SessionManager, SessionState } from '@/features/authentication';
import { SessionProvider } from '../providers/SessionProvider';
import { SessionGate } from './SessionGate';

jest.mock('expo-router', () => ({ router: { replace: jest.fn() } }));
jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

function createManager(initial: SessionState) {
  let state = initial;
  const listeners = new Set<() => void>();
  const manager: SessionManager = {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    restore: jest.fn(async () => undefined),
    retryRestore: jest.fn(async () => undefined),
    establish: jest.fn(),
    getAccessToken: jest.fn(),
    renew: jest.fn(),
    signOut: jest.fn(),
    acknowledgeExpiry: jest.fn(() => {
      state = { status: 'anonymous', expired: false };
      listeners.forEach((listener) => listener());
    }),
  };
  return manager;
}

function renderGate(state: SessionState) {
  const manager = createManager(state);
  render(
    <SessionProvider manager={manager}>
      <SessionGate>
        <Text>routes</Text>
      </SessionGate>
    </SessionProvider>,
  );
  return manager;
}

describe('SessionGate', () => {
  beforeEach(() => jest.clearAllMocks());

  it('covers the routes while the session is restored', () => {
    renderGate({ status: 'restoring' });

    expect(screen.getByTestId('session-restoring')).toBeTruthy();
    expect(screen.queryByText('Tu sesión expiró')).toBeNull();
  });

  it.each<SessionState>([
    { status: 'anonymous', expired: false },
    { status: 'authenticated', user: { id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role: 'patient' } },
  ])('shows the routes when the session is $status', (state) => {
    renderGate(state);

    expect(screen.getByText('routes')).toBeTruthy();
    expect(screen.queryByTestId('session-restoring')).toBeNull();
    expect(screen.queryByText('Tu sesión expiró')).toBeNull();
  });

  it.each([
    ['network', 'Sin conexión a internet'],
    ['server', 'Algo salió mal de nuestro lado'],
  ] as const)('offers a retry and the 123 line after a %s failure', (reason, title) => {
    const manager = renderGate({ status: 'unavailable', reason, retrying: false });

    expect(screen.getByRole('header', { name: title })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Llamar al 123' })).toBeTruthy();
    expect(screen.queryByText('routes')).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));

    expect(manager.retryRestore).toHaveBeenCalledTimes(1);
  });

  it('shows the running retry', () => {
    renderGate({ status: 'unavailable', reason: 'network', retrying: true });

    expect(screen.getByRole('button', { name: 'Reintentar', busy: true })).toBeTruthy();
  });

  it('shows the expired session and goes back to sign-in', () => {
    const manager = renderGate({ status: 'anonymous', expired: true });

    expect(screen.getByRole('header', { name: 'Tu sesión expiró' })).toBeTruthy();
    act(() => fireEvent.press(screen.getByRole('button', { name: 'Iniciar sesión' })));

    expect(router.replace).toHaveBeenCalledWith('/login');
    expect(manager.acknowledgeExpiry).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Tu sesión expiró')).toBeNull();
  });
});
