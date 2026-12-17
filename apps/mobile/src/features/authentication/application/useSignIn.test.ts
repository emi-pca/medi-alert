import { act, renderHook } from '@testing-library/react-native';
import type { AccountRole, SignInCredentials, SignedInAccount } from './models/AuthModels';
import { SignInError } from './models/SignInError';
import type { AuthRepository } from './ports/AuthRepository';
import { useSignIn } from './useSignIn';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

const credentials: SignInCredentials = { role: 'patient', documentType: 'CC', documentNumber: '1000000001', password: 'Prueba123' };

const account = (role: AccountRole): SignedInAccount => ({
  user: { id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role },
  tokens: { accessToken: 'access', idToken: 'id', refreshToken: 'refresh', accessTokenExpiresAt: '2099-01-01T00:00:00.000Z' },
});

const repositoryWith = (signIn: AuthRepository['signIn']): AuthRepository => ({ signIn: jest.fn(signIn) });

describe('useSignIn', () => {
  it('starts idle and signs in through the repository', async () => {
    const request = deferred<SignedInAccount>();
    const repository = repositoryWith(() => request.promise);
    const { result } = renderHook(() => useSignIn(repository));

    expect(result.current.state).toEqual({ status: 'idle' });
    let pending!: Promise<void>;
    act(() => { pending = result.current.submit(credentials); });
    expect(result.current.state).toEqual({ status: 'submitting' });
    await act(async () => {
      request.resolve(account('patient'));
      await pending;
    });

    expect(repository.signIn).toHaveBeenCalledWith(credentials);
    expect(result.current.state).toEqual({ status: 'success', session: account('patient') });
  });

  it.each([
    ['paramedic', 'roleMismatch'],
    ['unsupported', 'roleNotSupported'],
  ] as const)('rejects an account whose server role is %s', async (role, reason) => {
    const repository = repositoryWith(async () => account(role));
    const { result } = renderHook(() => useSignIn(repository));

    await act(() => result.current.submit(credentials));

    expect(result.current.state).toEqual({ status: 'error', reason });
  });

  it('exposes the reason of a sign-in error and treats other failures as unknown', async () => {
    const signIn = jest.fn<Promise<SignedInAccount>, [SignInCredentials]>()
      .mockRejectedValueOnce(new SignInError('invalidCredentials'))
      .mockRejectedValueOnce(new Error('unexpected'));
    const repository: AuthRepository = { signIn };
    const { result } = renderHook(() => useSignIn(repository));

    await act(() => result.current.submit(credentials));
    expect(result.current.state).toEqual({ status: 'error', reason: 'invalidCredentials' });
    await act(() => result.current.submit(credentials));
    expect(result.current.state).toEqual({ status: 'error', reason: 'unknown' });
  });

  it('retries with the last credentials', async () => {
    const signIn = jest.fn<Promise<SignedInAccount>, [SignInCredentials]>()
      .mockRejectedValueOnce(new SignInError('network'))
      .mockResolvedValueOnce(account('patient'));
    const repository: AuthRepository = { signIn };
    const { result } = renderHook(() => useSignIn(repository));

    await act(() => result.current.submit(credentials));
    expect(result.current.state).toEqual({ status: 'error', reason: 'network' });
    await act(() => result.current.retry());

    expect(signIn).toHaveBeenNthCalledWith(2, credentials);
    expect(result.current.state.status).toBe('success');
  });

  it('does nothing on retry before any attempt', async () => {
    const repository = repositoryWith(async () => account('patient'));
    const { result } = renderHook(() => useSignIn(repository));

    await act(() => result.current.retry());

    expect(repository.signIn).not.toHaveBeenCalled();
    expect(result.current.state).toEqual({ status: 'idle' });
  });

  it('lets the latest attempt win and ignores a stale completion', async () => {
    const first = deferred<SignedInAccount>();
    const second = deferred<SignedInAccount>();
    const signIn = jest.fn<Promise<SignedInAccount>, [SignInCredentials]>()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const repository: AuthRepository = { signIn };
    const { result } = renderHook(() => useSignIn(repository));

    let firstPending!: Promise<void>;
    let secondPending!: Promise<void>;
    act(() => { firstPending = result.current.submit(credentials); });
    act(() => { secondPending = result.current.submit({ ...credentials, password: 'Otra1234' }); });
    await act(async () => {
      second.reject(new SignInError('invalidCredentials'));
      await secondPending;
    });
    await act(async () => {
      first.resolve(account('patient'));
      await firstPending;
    });

    expect(result.current.state).toEqual({ status: 'error', reason: 'invalidCredentials' });
  });

  it('dismisses only an error', async () => {
    const signIn = jest.fn<Promise<SignedInAccount>, [SignInCredentials]>()
      .mockRejectedValueOnce(new SignInError('invalidCredentials'))
      .mockResolvedValueOnce(account('patient'));
    const repository: AuthRepository = { signIn };
    const { result } = renderHook(() => useSignIn(repository));

    await act(() => result.current.submit(credentials));
    act(() => result.current.dismissError());
    expect(result.current.state).toEqual({ status: 'idle' });

    await act(() => result.current.submit(credentials));
    act(() => result.current.dismissError());
    expect(result.current.state.status).toBe('success');
  });

  it('ignores a completion after unmount', async () => {
    const request = deferred<SignedInAccount>();
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const repository = repositoryWith(() => request.promise);
    const { result, unmount } = renderHook(() => useSignIn(repository));

    let pending!: Promise<void>;
    act(() => { pending = result.current.submit(credentials); });
    unmount();
    await act(async () => {
      request.resolve(account('patient'));
      await pending;
    });

    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('starts again from idle when the repository is replaced and ignores the old attempt', async () => {
    const request = deferred<SignedInAccount>();
    const first = repositoryWith(() => request.promise);
    const second = repositoryWith(async () => account('patient'));
    const { result, rerender } = renderHook(({ repository }: { repository: AuthRepository }) => useSignIn(repository), { initialProps: { repository: first } });

    let pending!: Promise<void>;
    act(() => { pending = result.current.submit(credentials); });
    rerender({ repository: second });
    expect(result.current.state).toEqual({ status: 'idle' });
    await act(async () => {
      request.resolve(account('patient'));
      await pending;
    });

    expect(result.current.state).toEqual({ status: 'idle' });
  });
});
