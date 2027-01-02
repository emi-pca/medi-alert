import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import type { ActiveEmergency } from './models/EmergencyModels';
import { EmergencyRequestError } from './models/EmergencyRequestError';
import type { EmergencyRepository } from './ports/EmergencyRepository';
import { SEARCH_WAIT_MS, UPDATE_INTERVAL_MS, useActiveEmergency } from './useActiveEmergency';

const emergency: ActiveEmergency = { id: 'emergency-1', code: 'E-0001', status: 'searching', requestedAt: '2027-01-02T15:00:00.000Z' };
const active = { status: 'active', emergency, outdated: false };

let changeAppState: (status: AppStateStatus) => void;
const removeListener = jest.fn();

async function setup(getActiveEmergency: EmergencyRepository['getActiveEmergency']) {
  const repository = { getActiveEmergency: jest.fn(getActiveEmergency), createEmergency: jest.fn(), cancelEmergency: jest.fn() };
  const view = renderHook(({ source }: { source: EmergencyRepository }) => useActiveEmergency(source), { initialProps: { source: repository } });
  await act(async () => undefined);
  return { ...view, repository };
}

const advance = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  jest.useFakeTimers();
  removeListener.mockClear();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    changeAppState = listener as typeof changeAppState;
    return { remove: removeListener } as never;
  });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('useActiveEmergency', () => {
  it('loads the emergency and keeps it up to date', async () => {
    const updated = { ...emergency, address: 'Calle Ficticia 2' };
    const { result, repository } = await setup(jest.fn(async () => updated).mockResolvedValueOnce(emergency as never));
    expect(result.current.state).toEqual(active);

    await advance(UPDATE_INTERVAL_MS);

    expect(result.current.state).toEqual({ ...active, emergency: updated });
    expect(repository.getActiveEmergency).toHaveBeenCalledTimes(2);
  });

  it('waits for each answer before asking again', async () => {
    const { result, repository } = await setup(() => new Promise(() => undefined));

    await advance(UPDATE_INTERVAL_MS * 3);

    expect(result.current.state).toEqual({ status: 'loading' });
    expect(repository.getActiveEmergency).toHaveBeenCalledTimes(1);
  });

  it('keeps the emergency when an update fails, and recovers on its own', async () => {
    const { result } = await setup(jest.fn(async () => emergency).mockResolvedValueOnce(emergency).mockRejectedValueOnce(new EmergencyRequestError('network')));

    await advance(UPDATE_INTERVAL_MS);
    expect(result.current.state).toEqual({ ...active, outdated: true });
    await advance(UPDATE_INTERVAL_MS);

    expect(result.current.state).toEqual(active);
  });

  it.each([
    [new EmergencyRequestError('network'), 'network'],
    [new EmergencyRequestError('server'), 'server'],
    [new Error('unexpected'), 'unknown'],
  ])('can be retried when it was never loaded because of %p', async (cause, reason) => {
    const { result } = await setup(jest.fn(async () => emergency).mockRejectedValueOnce(cause));
    expect(result.current.state).toEqual({ status: 'unavailable', reason });

    await act(async () => result.current.retry());

    expect(result.current.state).toEqual(active);
  });

  it('stops asking once there is no emergency', async () => {
    const { result, repository } = await setup(async () => undefined);
    expect(result.current.state).toEqual({ status: 'none' });

    await advance(UPDATE_INTERVAL_MS * 3);

    expect(repository.getActiveEmergency).toHaveBeenCalledTimes(1);
    expect(result.current.overdue).toBe(false);
  });

  it('rests in the background and updates as soon as the person comes back', async () => {
    const { repository } = await setup(async () => emergency);

    await act(async () => changeAppState('active'));
    expect(repository.getActiveEmergency).toHaveBeenCalledTimes(1);
    await act(async () => changeAppState('background'));
    await advance(UPDATE_INTERVAL_MS * 3);
    expect(repository.getActiveEmergency).toHaveBeenCalledTimes(1);
    await act(async () => changeAppState('active'));

    expect(repository.getActiveEmergency).toHaveBeenCalledTimes(2);
  });

  it('is overdue after the defined time, and waits the same again when asked to', async () => {
    const { result } = await setup(async () => emergency);

    await advance(SEARCH_WAIT_MS - 1);
    expect(result.current.overdue).toBe(false);
    await advance(1);
    expect(result.current.overdue).toBe(true);

    act(() => result.current.keepWaiting());
    expect(result.current.overdue).toBe(false);
    await advance(SEARCH_WAIT_MS);
    expect(result.current.overdue).toBe(true);
    expect(result.current.state).toEqual(active);
  });

  it('starts over with another repository and ignores the late answer', async () => {
    let answer!: (value: ActiveEmergency) => void;
    const { result, rerender } = await setup(() => new Promise((resolve) => { answer = resolve; }));

    rerender({ source: { getActiveEmergency: async () => undefined, createEmergency: jest.fn(), cancelEmergency: jest.fn() } });
    expect(result.current.state).toEqual({ status: 'loading' });
    await act(async () => answer(emergency));

    expect(result.current.state).toEqual({ status: 'none' });
  });

  it('stops everything when it unmounts', async () => {
    const { repository, unmount } = await setup(async () => emergency);

    unmount();
    await advance(SEARCH_WAIT_MS);

    expect(repository.getActiveEmergency).toHaveBeenCalledTimes(1);
    expect(removeListener).toHaveBeenCalledTimes(1);
    expect(jest.getTimerCount()).toBe(0);
  });
});
