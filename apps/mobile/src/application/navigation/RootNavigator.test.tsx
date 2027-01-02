import { router } from 'expo-router';
import { act, renderRouter, screen, testRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';
import type { AuthenticatedUser, SessionManager, SessionState } from '@/features/authentication';
import { SessionProvider } from '../providers/SessionProvider';
import { GroupNavigator, RootNavigator } from './RootNavigator';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const signedIn = (role: AuthenticatedUser['role']): SessionState => ({
  status: 'authenticated',
  user: { id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role },
});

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
    acknowledgeExpiry: jest.fn(),
    signOut: jest.fn(async () => setState({ status: 'anonymous', expired: false })),
  };
  function setState(next: SessionState) {
    state = next;
    listeners.forEach((listener) => listener());
  }
  return { manager, setState };
}

/** Renders the real root and group navigators over stand-in routes with the same file tree as `app/`. */
function renderApp(state: SessionState, initialUrl: string) {
  const session = createManager(state);
  const router = renderRouter(
    {
      _layout: () => (
        <SessionProvider manager={session.manager}>
          <RootNavigator />
        </SessionProvider>
      ),
      '(public)/_layout': GroupNavigator,
      '(public)/index': () => <Text>bienvenida</Text>,
      '(public)/login': () => <Text>inicio de sesión</Text>,
      '(patient)/_layout': GroupNavigator,
      '(patient)/home': () => <Text>inicio del paciente</Text>,
      '(patient)/request-help': () => <Text>pedir ayuda</Text>,
      '(patient)/active-emergency': () => <Text>emergencia activa</Text>,
      '(paramedic)/_layout': GroupNavigator,
      '(paramedic)/emergencies': () => <Text>inicio del paramédico</Text>,
    },
    { initialUrl },
  );
  return { ...session, getPathname: router.getPathname };
}

describe('RootNavigator', () => {
  it.each([
    ['patient', '/home', 'inicio del paciente'],
    ['paramedic', '/emergencies', 'inicio del paramédico'],
  ] as const)('takes a %s from sign-in to their home', (role, pathname, text) => {
    const app = renderApp({ status: 'anonymous', expired: false }, '/login');
    expect(screen.getByText('inicio de sesión')).toBeTruthy();

    act(() => app.setState(signedIn(role)));

    expect(app.getPathname()).toBe(pathname);
    expect(screen.getByText(text)).toBeTruthy();
    expect(screen.queryByText('inicio de sesión')).toBeNull();
  });

  // A guard filters the routes when the navigator renders; the test router keeps
  // the pathname of the opened link, so these cases check what is on screen.
  it.each([
    ['patient', '/emergencies', 'inicio del paciente', 'inicio del paramédico'],
    ['paramedic', '/home', 'inicio del paramédico', 'inicio del paciente'],
    ['paramedic', '/request-help', 'inicio del paramédico', 'pedir ayuda'],
    ['paramedic', '/active-emergency', 'inicio del paramédico', 'emergencia activa'],
    ['patient', '/login', 'inicio del paciente', 'inicio de sesión'],
    ['paramedic', '/', 'inicio del paramédico', 'bienvenida'],
  ] as const)('shows a %s who opens %s their own home', (role, initialUrl, own, other) => {
    renderApp(signedIn(role), initialUrl);

    expect(screen.getByText(own)).toBeTruthy();
    expect(screen.queryByText(other)).toBeNull();
  });

  it.each(['/home', '/emergencies'])('sends someone without a session who opens %s to the welcome', (initialUrl) => {
    renderApp({ status: 'anonymous', expired: false }, initialUrl);

    expect(screen.getByText('bienvenida')).toBeTruthy();
    expect(screen.queryByText(/^inicio del/)).toBeNull();
  });

  it('keeps private routes closed while the session is restored', () => {
    renderApp({ status: 'restoring' }, '/home');

    expect(screen.queryByText('inicio del paciente')).toBeNull();
  });

  it('returns to the public routes when the session ends', () => {
    const session = renderApp(signedIn('patient'), '/home');

    act(() => session.setState({ status: 'anonymous', expired: false }));

    expect(screen.queryByText('inicio del paciente')).toBeNull();
    expect(screen.getByText('bienvenida')).toBeTruthy();
  });

  it.each([
    ['patient', 'inicio del paciente'],
    ['paramedic', 'inicio del paramédico'],
  ] as const)('leaves no private screen to go back to after a %s signs out', async (role, home) => {
    const app = renderApp({ status: 'anonymous', expired: false }, '/login');
    act(() => app.setState(signedIn(role)));
    expect(screen.getByText(home)).toBeTruthy();

    await act(() => app.manager.signOut());

    expect(screen.queryByText(home)).toBeNull();
    expect(screen.getByText('bienvenida')).toBeTruthy();
    expect(testRouter.canGoBack()).toBe(false);
  });

  it('opens the request for help once when the SOS is pressed twice', () => {
    const app = renderApp(signedIn('patient'), '/home');

    act(() => { router.navigate('/request-help'); router.navigate('/request-help'); });
    expect(screen.getByText('pedir ayuda')).toBeTruthy();
    act(() => router.back());

    expect(app.getPathname()).toBe('/home');
  });

  it('goes back from the active emergency to the home, not to the request', () => {
    const app = renderApp(signedIn('patient'), '/home');
    act(() => router.navigate('/request-help'));

    act(() => router.replace('/active-emergency'));
    expect(screen.getByText('emergencia activa')).toBeTruthy();
    act(() => router.back());

    expect(app.getPathname()).toBe('/home');
  });
});
