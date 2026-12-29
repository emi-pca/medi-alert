import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import type { DeviceLocation, LocationAccess } from './models/LocationModels';
import type { LocationRepository } from './ports/LocationRepository';
import { LOCATION_TIMEOUT_MS, useDeviceLocation } from './useDeviceLocation';

const location: DeviceLocation = { latitude: 1, longitude: 2, accuracyMeters: 8, address: 'Calle Ficticia 1' };

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

function createRepository(access: LocationAccess, overrides: Partial<LocationRepository> = {}) {
  return {
    getAccess: jest.fn(async () => access),
    requestPermission: jest.fn(async (): Promise<LocationAccess> => 'granted'),
    getCurrentLocation: jest.fn(async () => location),
    enableServices: jest.fn(async () => undefined),
    openAppSettings: jest.fn(async () => undefined),
    ...overrides,
  } as jest.Mocked<LocationRepository>;
}

const settle = () => act(async () => undefined);

let changeAppState: (status: AppStateStatus) => void;
let removeListener: jest.Mock;

async function returnToApp() {
  await act(async () => { changeAppState('background'); changeAppState('active'); });
}

async function renderLocation(repository: LocationRepository) {
  const view = renderHook(() => useDeviceLocation(repository));
  await settle();
  return view;
}

beforeEach(() => {
  removeListener = jest.fn();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    changeAppState = listener as typeof changeAppState;
    return { remove: removeListener } as never;
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('useDeviceLocation', () => {
  it('finds the location without asking when there is access', async () => {
    const repository = createRepository('granted');
    const { result } = renderHook(() => useDeviceLocation(repository));

    expect(result.current.state).toEqual({ status: 'checking' });
    await settle();

    expect(result.current.state).toEqual({ status: 'ready', location });
    expect(repository.requestPermission).not.toHaveBeenCalled();
  });

  it.each<[LocationAccess, string]>([
    ['undetermined', 'permissionNeeded'],
    ['denied', 'permissionDenied'],
    ['servicesOff', 'servicesOff'],
  ])('with %s access reports %s and asks for nothing', async (access, status) => {
    const repository = createRepository(access);
    const { result } = await renderLocation(repository);

    expect(result.current.state).toEqual({ status });
    expect(repository.requestPermission).not.toHaveBeenCalled();
    expect(repository.getCurrentLocation).not.toHaveBeenCalled();
  });

  it('asks for the permission on demand and then finds the location', async () => {
    const pending = deferred<DeviceLocation>();
    const { result } = await renderLocation(createRepository('undetermined', { getCurrentLocation: () => pending.promise }));

    await act(async () => { void result.current.requestPermission(); });
    expect(result.current.state).toEqual({ status: 'locating' });
    await act(async () => pending.resolve(location));

    expect(result.current.state).toEqual({ status: 'ready', location });
  });

  it('keeps the permission as denied when the system question closes and could be asked again', async () => {
    const answer = deferred<LocationAccess>();
    const { result } = await renderLocation(createRepository('undetermined', { requestPermission: () => answer.promise }));

    act(() => { void result.current.requestPermission(); });
    await returnToApp();
    await act(async () => answer.resolve('denied'));
    expect(result.current.state).toEqual({ status: 'permissionDenied' });
    await returnToApp();

    expect(result.current.state).toEqual({ status: 'permissionDenied' });
  });

  it('checks again after coming back from the settings', async () => {
    const repository = createRepository('granted');
    repository.getAccess.mockResolvedValueOnce('denied');
    const { result } = await renderLocation(repository);

    await act(() => result.current.openAppSettings());
    expect(repository.openAppSettings).toHaveBeenCalledTimes(1);
    await returnToApp();

    expect(result.current.state).toEqual({ status: 'ready', location });
  });

  it('notices when the GPS was turned off while the app was in the background', async () => {
    const repository = createRepository('servicesOff');
    repository.getAccess.mockResolvedValueOnce('granted');
    const { result } = await renderLocation(repository);
    expect(result.current.state.status).toBe('ready');

    await returnToApp();

    expect(result.current.state).toEqual({ status: 'servicesOff' });
  });

  it('does not check again for a brief interruption that never left the app', async () => {
    const repository = createRepository('granted');
    await renderLocation(repository);

    await act(async () => { changeAppState('inactive'); changeAppState('active'); });

    expect(repository.getAccess).toHaveBeenCalledTimes(1);
  });

  it('checks again after asking to turn on the GPS, also when the person declines', async () => {
    const repository = createRepository('granted', { enableServices: jest.fn().mockRejectedValueOnce(new Error('declined')).mockResolvedValueOnce(undefined) });
    repository.getAccess.mockResolvedValueOnce('servicesOff').mockResolvedValueOnce('servicesOff');
    const { result } = await renderLocation(repository);

    await act(() => result.current.enableServices());
    expect(result.current.state).toEqual({ status: 'servicesOff' });
    await act(() => result.current.enableServices());

    expect(result.current.state).toEqual({ status: 'ready', location });
  });

  it('stays usable when the settings cannot be opened', async () => {
    const { result } = await renderLocation(createRepository('denied', { openAppSettings: async () => { throw new Error('unsupported'); } }));

    await act(() => result.current.openAppSettings());

    expect(result.current.state).toEqual({ status: 'permissionDenied' });
  });

  it('says the location was not found when the device fails, and retries', async () => {
    const repository = createRepository('granted');
    repository.getCurrentLocation.mockRejectedValueOnce(new Error('no signal'));
    const { result } = await renderLocation(repository);
    expect(result.current.state).toEqual({ status: 'notFound' });

    await act(() => result.current.retry());

    expect(result.current.state).toEqual({ status: 'ready', location });
  });

  it('says the location was not found when the access cannot be read', async () => {
    const { result } = await renderLocation(createRepository('granted', { getAccess: async () => { throw new Error('native'); } }));

    expect(result.current.state).toEqual({ status: 'notFound' });
  });

  it('stops waiting when the location takes too long, and ignores it if it arrives later', async () => {
    jest.useFakeTimers();
    const pending = deferred<DeviceLocation>();
    const { result } = await renderLocation(createRepository('granted', { getCurrentLocation: () => pending.promise }));

    await act(async () => { jest.advanceTimersByTime(LOCATION_TIMEOUT_MS - 1); });
    expect(result.current.state).toEqual({ status: 'locating' });
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(result.current.state).toEqual({ status: 'notFound' });
    await act(async () => pending.resolve(location));

    expect(result.current.state).toEqual({ status: 'notFound' });
  });

  it('only keeps the answer of the latest attempt', async () => {
    const first = deferred<DeviceLocation>();
    const getCurrentLocation = jest.fn(async () => location).mockReturnValueOnce(first.promise);
    const { result } = await renderLocation(createRepository('granted', { getCurrentLocation }));

    await act(() => result.current.retry());
    await act(async () => first.resolve({ ...location, address: 'Antigua' }));

    expect(result.current.state).toEqual({ status: 'ready', location });
  });

  it('starts again and ignores the previous answer when the repository is replaced', async () => {
    const old = deferred<DeviceLocation>();
    const { result, rerender } = renderHook(({ source }: { source: LocationRepository }) => useDeviceLocation(source), {
      initialProps: { source: createRepository('granted', { getCurrentLocation: () => old.promise }) as LocationRepository },
    });
    await settle();

    rerender({ source: createRepository('undetermined') });
    expect(result.current.state).toEqual({ status: 'checking' });
    await act(async () => old.resolve(location));

    expect(result.current.state).toEqual({ status: 'permissionNeeded' });
  });

  it('stops listening and ignores answers after unmount', async () => {
    const pending = deferred<DeviceLocation>();
    const { result, unmount } = await renderLocation(createRepository('granted', { getCurrentLocation: () => pending.promise }));

    unmount();
    await act(async () => pending.resolve(location));

    expect(removeListener).toHaveBeenCalledTimes(1);
    expect(result.current.state).toEqual({ status: 'locating' });
  });
});
