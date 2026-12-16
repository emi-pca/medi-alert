import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useWelcomeGate } from './useWelcomeGate';
import type { WelcomePreferenceRepository } from './ports/WelcomePreferenceRepository';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function createRepository(overrides: Partial<WelcomePreferenceRepository> = {}): WelcomePreferenceRepository {
  return {
    hasSeenWelcome: jest.fn().mockResolvedValue(false),
    markWelcomeSeen: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe('useWelcomeGate', () => {
  it('checks first and shows the welcome on first use', async () => {
    const read = deferred<boolean>();
    const repository = createRepository({ hasSeenWelcome: () => read.promise });
    const { result } = renderHook(() => useWelcomeGate(repository));

    expect(result.current.status).toBe('checking');
    await act(async () => read.resolve(false));
    expect(result.current.status).toBe('show');
  });

  it('skips the welcome once it was seen', async () => {
    const repository = createRepository({ hasSeenWelcome: jest.fn().mockResolvedValue(true) });
    const { result } = renderHook(() => useWelcomeGate(repository));

    await waitFor(() => expect(result.current.status).toBe('skip'));
  });

  it('shows the welcome when the preference cannot be read', async () => {
    const repository = createRepository({ hasSeenWelcome: jest.fn().mockRejectedValue(new Error('storage unavailable')) });
    const { result } = renderHook(() => useWelcomeGate(repository));

    await waitFor(() => expect(result.current.status).toBe('show'));
  });

  it('ignores a read that completes after unmount', async () => {
    const read = deferred<boolean>();
    const repository = createRepository({ hasSeenWelcome: () => read.promise });
    const { result, unmount } = renderHook(() => useWelcomeGate(repository));

    unmount();
    await act(async () => read.resolve(true));
    expect(result.current.status).toBe('checking');
  });

  it('ignores a failed read that completes after unmount', async () => {
    const read = deferred<boolean>();
    const repository = createRepository({ hasSeenWelcome: () => read.promise });
    const { result, unmount } = renderHook(() => useWelcomeGate(repository));

    unmount();
    await act(async () => read.reject(new Error('storage unavailable')));
    expect(result.current.status).toBe('checking');
  });

  it('checks again when the repository is replaced and ignores the previous read', async () => {
    const firstRead = deferred<boolean>();
    const secondRead = deferred<boolean>();
    const first = createRepository({ hasSeenWelcome: () => firstRead.promise });
    const second = createRepository({ hasSeenWelcome: () => secondRead.promise });
    const { result, rerender } = renderHook(
      ({ repository }: { repository: WelcomePreferenceRepository }) => useWelcomeGate(repository),
      { initialProps: { repository: first } },
    );

    rerender({ repository: second });
    await act(async () => firstRead.resolve(true));
    expect(result.current.status).toBe('checking');
    await act(async () => secondRead.resolve(false));
    expect(result.current.status).toBe('show');
  });

  it('records the welcome as seen through the repository', async () => {
    const repository = createRepository();
    const { result } = renderHook(() => useWelcomeGate(repository));

    await act(async () => result.current.markSeen());
    expect(repository.markWelcomeSeen).toHaveBeenCalledTimes(1);
  });

  it('does not fail when the preference cannot be saved', async () => {
    const repository = createRepository({ markWelcomeSeen: jest.fn().mockRejectedValue(new Error('storage full')) });
    const { result } = renderHook(() => useWelcomeGate(repository));

    await expect(act(async () => result.current.markSeen())).resolves.toBeUndefined();
  });
});
