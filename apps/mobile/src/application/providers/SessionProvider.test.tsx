import { act, render, renderHook, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import type { PropsWithChildren } from 'react';
import { createInMemorySessionStorage } from '@/core/session';
import { createSessionManager, type AuthenticatedSession, type SessionRepository } from '@/features/authentication';
import { SessionProvider, useSession } from './SessionProvider';

const repository: SessionRepository = { refresh: jest.fn(), getCurrentUser: jest.fn(), revoke: jest.fn(async () => undefined) };
const session: AuthenticatedSession = {
  user: { id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role: 'paramedic' },
  tokens: { accessToken: 'access', idToken: 'id', refreshToken: 'refresh', accessTokenExpiresAt: '2099-01-01T00:00:00.000Z' },
};

function SessionStatus() {
  const { state } = useSession();
  return <Text>{state.status}</Text>;
}

describe('SessionProvider', () => {
  it('restores the stored session on mount and shares its state', async () => {
    const manager = createSessionManager({ storage: createInMemorySessionStorage(), repository });
    const restore = jest.spyOn(manager, 'restore');

    render(<SessionProvider manager={manager}><SessionStatus /></SessionProvider>);

    expect(restore).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('anonymous')).toBeTruthy();
  });

  it('updates the consumers when a session is established', async () => {
    const manager = createSessionManager({ storage: createInMemorySessionStorage(), repository });
    const wrapper = ({ children }: PropsWithChildren) => <SessionProvider manager={manager}>{children}</SessionProvider>;
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(() => result.current.establish(session));

    expect(result.current.state).toEqual({ status: 'authenticated', user: session.user });
  });

  it('signs out through the shared session', async () => {
    const manager = createSessionManager({ storage: createInMemorySessionStorage(), repository });
    const wrapper = ({ children }: PropsWithChildren) => <SessionProvider manager={manager}>{children}</SessionProvider>;
    const { result } = renderHook(() => useSession(), { wrapper });
    await act(() => result.current.establish(session));

    await act(() => result.current.signOut());

    expect(repository.revoke).toHaveBeenCalledWith({ idToken: 'id', refreshToken: 'refresh' });
    expect(result.current.state).toEqual({ status: 'anonymous', expired: false });
  });

  it('requires the provider', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      expect(() => renderHook(() => useSession())).toThrow('useSession must be used inside SessionProvider.');
    } finally {
      consoleError.mockRestore();
    }
  });
});
