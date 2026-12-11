import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useHome } from './useHome';
import type { HomeRepository } from './ports/HomeRepository';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

const metric = (value: string) => [{ id: value, label: 'Metric', value, tone: 'primary' as const }];

describe('useHome', () => {
  it('starts loading and exposes a successful result from the injected repository', async () => {
    const request = deferred<ReturnType<typeof metric>>();
    const repository: HomeRepository = { getActions: () => [], getMetrics: () => request.promise };
    const { result } = renderHook(() => useHome(repository));

    expect(result.current.status).toBe('loading');
    await act(async () => request.resolve(metric('initial')));
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.metrics).toEqual(metric('initial'));
  });

  it('uses latest-request-wins for concurrent refreshes and ignores stale errors', async () => {
    const first = deferred<ReturnType<typeof metric>>();
    const second = deferred<ReturnType<typeof metric>>();
    const repository: HomeRepository = {
      getActions: () => [],
      getMetrics: jest.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise),
    };
    const { result } = renderHook(() => useHome(repository));

    await act(async () => { result.current.refresh(); });
    await act(async () => second.resolve(metric('latest')));
    await waitFor(() => expect(result.current.metrics).toEqual(metric('latest')));
    await act(async () => first.reject(new Error('stale failure')));

    expect(result.current.status).toBe('success');
    expect(result.current.metrics).toEqual(metric('latest'));
  });

  it('preserves metrics during refresh and exposes a typed error cause', async () => {
    const initial = deferred<ReturnType<typeof metric>>();
    const failed = deferred<ReturnType<typeof metric>>();
    const cause = new Error('network unavailable');
    const repository: HomeRepository = {
      getActions: () => [],
      getMetrics: jest.fn().mockReturnValueOnce(initial.promise).mockReturnValueOnce(failed.promise),
    };
    const { result } = renderHook(() => useHome(repository));

    await act(async () => initial.resolve(metric('cached')));
    await waitFor(() => expect(result.current.status).toBe('success'));
    let refreshPromise: Promise<void> | undefined;
    await act(async () => { refreshPromise = result.current.refresh(); });
    expect(result.current.loading).toBe(true);
    expect(result.current.metrics).toEqual(metric('cached'));
    await act(async () => failed.reject(cause));
    await refreshPromise;

    expect(result.current.status).toBe('error');
    expect(result.current.metrics).toEqual(metric('cached'));
    expect(result.current.error?.cause).toBe(cause);
  });

  it('supports retry after an error without retaining the error state', async () => {
    const failure = deferred<ReturnType<typeof metric>>();
    const success = Promise.resolve(metric('recovered'));
    const repository: HomeRepository = {
      getActions: () => [],
      getMetrics: jest.fn().mockReturnValueOnce(failure.promise).mockReturnValueOnce(success),
    };
    const { result } = renderHook(() => useHome(repository));

    await act(async () => failure.reject(new Error('temporary')));
    await waitFor(() => expect(result.current.status).toBe('error'));
    await act(async () => { result.current.refresh(); });
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.metrics).toEqual(metric('recovered'));
  });

  it('clears repository A before repository B resolves and ignores an old refresh callback', async () => {
    const oldRequest = deferred<ReturnType<typeof metric>>();
    const nextRequest = deferred<ReturnType<typeof metric>>();
    const firstRepository: HomeRepository = { getActions: () => [{ id: 'a', label: 'A', icon: 'list' }], getMetrics: () => oldRequest.promise };
    const nextMetrics = jest.fn(() => nextRequest.promise);
    const nextRepository: HomeRepository = { getActions: () => [{ id: 'b', label: 'B', icon: 'chart' }], getMetrics: nextMetrics };
    const { result, rerender, unmount } = renderHook(({ repository }: { repository: HomeRepository }) => useHome(repository), { initialProps: { repository: firstRepository } });

    await act(async () => oldRequest.resolve(metric('A')));
    await waitFor(() => expect(result.current.metrics).toEqual(metric('A')));
    const oldRefresh = result.current.refresh;

    await act(async () => rerender({ repository: nextRepository }));
    expect(result.current.metrics).toEqual([]);
    expect(result.current.actions).toEqual([{ id: 'b', label: 'B', icon: 'chart' }]);

    await act(async () => oldRefresh());
    expect(nextMetrics).toHaveBeenCalledTimes(1);
    expect(result.current.metrics).toEqual([]);

    await act(async () => nextRequest.resolve(metric('B')));
    await waitFor(() => expect(result.current.metrics).toEqual(metric('B')));
    expect(result.current.metrics).not.toEqual(metric('A'));

    unmount();
  });

  it('ignores a completion after unmount', async () => {
    const request = deferred<ReturnType<typeof metric>>();
    const repository: HomeRepository = { getActions: () => [], getMetrics: () => request.promise };
    const { unmount } = renderHook(() => useHome(repository));

    unmount();
    await act(async () => request.resolve(metric('unmounted')));
  });
});
