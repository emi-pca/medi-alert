import { act, renderHook } from '@testing-library/react-native';
import { AvailabilityError } from './models/AvailabilityError';
import type { AvailabilityRepository } from './ports/AvailabilityRepository';
import { useAvailability } from './useAvailability';

function createRepositoryDouble(overrides: Partial<AvailabilityRepository> = {}) {
  return {
    getAvailability: jest.fn(overrides.getAvailability ?? (async () => false)),
    updateAvailability: jest.fn(overrides.updateAvailability ?? (async () => undefined)),
  };
}

async function setup(repository: AvailabilityRepository) {
  const view = renderHook(({ source }: { source: AvailabilityRepository }) => useAvailability(source), { initialProps: { source: repository } });
  await act(async () => undefined);
  return view;
}

describe('useAvailability', () => {
  it.each([true, false])('loads the availability that the server has (%p)', async (available) => {
    const { result } = await setup(createRepositoryDouble({ getAvailability: async () => available }));

    expect(result.current.state).toEqual({ status: 'ready', available, saving: false });
  });

  it('never assumes an availability while loading or after a failure, and can retry', async () => {
    const getAvailability = jest.fn(async () => true).mockRejectedValueOnce(new AvailabilityError('network')).mockRejectedValueOnce(new Error('unexpected'));
    const repository = createRepositoryDouble({ getAvailability });
    const { result } = renderHook(() => useAvailability(repository));
    expect(result.current.state).toEqual({ status: 'loading' });
    await act(() => result.current.changeAvailability(true));
    expect(result.current.state).toEqual({ status: 'loadFailed', reason: 'network' });

    await act(() => result.current.retryLoad());
    expect(result.current.state).toEqual({ status: 'loadFailed', reason: 'unknown' });
    await act(async () => { void result.current.retryLoad(); void result.current.retryLoad(); });

    expect(result.current.state).toEqual({ status: 'ready', available: true, saving: false });
    expect(getAvailability).toHaveBeenCalledTimes(3);
    expect(repository.updateAvailability).not.toHaveBeenCalled();
  });

  it('shows the change at once and sends it a single time until the server confirms it', async () => {
    let confirm!: () => void;
    const repository = createRepositoryDouble({ updateAvailability: () => new Promise<void>((resolve) => { confirm = resolve; }) });
    const { result } = await setup(repository);

    act(() => { void result.current.changeAvailability(true); void result.current.changeAvailability(true); });
    act(() => { void result.current.changeAvailability(false); });
    expect(result.current.state).toEqual({ status: 'ready', available: true, saving: true });
    await act(async () => confirm());

    expect(result.current.state).toEqual({ status: 'ready', available: true, saving: false });
    expect(repository.updateAvailability.mock.calls).toEqual([[true]]);
  });

  it('does not send the value it already has', async () => {
    const repository = createRepositoryDouble();
    const { result } = await setup(repository);

    await act(() => result.current.changeAvailability(false));

    expect(repository.updateAvailability).not.toHaveBeenCalled();
  });

  it.each([true, false])('goes back to the previous value when changing to %p fails, and forgets the failure on retry', async (requested) => {
    const updateAvailability = jest.fn(async () => undefined).mockRejectedValueOnce(new AvailabilityError('server'));
    const { result } = await setup(createRepositoryDouble({ getAvailability: async () => !requested, updateAvailability }));

    await act(() => result.current.changeAvailability(requested));
    expect(result.current.state).toEqual({ status: 'ready', available: !requested, saving: false, failure: 'server' });
    await act(() => result.current.changeAvailability(requested));

    expect(result.current.state).toEqual({ status: 'ready', available: requested, saving: false });
  });

  it('ignores answers after replacing the repository or unmounting', async () => {
    let confirm!: () => void;
    const updateAvailability = () => new Promise<void>((resolve) => { confirm = resolve; });
    const { result, rerender, unmount } = await setup(createRepositoryDouble({ updateAvailability }));
    act(() => { void result.current.changeAvailability(true); });
    const confirmFirst = confirm;

    rerender({ source: createRepositoryDouble({ updateAvailability }) });
    expect(result.current.state).toEqual({ status: 'loading' });
    await act(async () => confirmFirst());
    expect(result.current.state).toEqual({ status: 'ready', available: false, saving: false });

    act(() => { void result.current.changeAvailability(true); });
    unmount();
    await act(async () => confirm());
    expect(result.current.state).toEqual({ status: 'ready', available: true, saving: true });
  });
});
