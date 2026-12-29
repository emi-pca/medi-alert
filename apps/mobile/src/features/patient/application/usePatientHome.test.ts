import { act, renderHook } from '@testing-library/react-native';
import type { DeviceLocation, LocationRepository } from '@/features/location';
import type { MedicalProfile } from './models/PatientHomeModels';
import type { MedicalProfileRepository } from './ports/MedicalProfileRepository';
import { usePatientHome } from './usePatientHome';

const location: DeviceLocation = { latitude: 1, longitude: 2, address: 'Calle Ficticia 1', accuracyMeters: 8 };
const profile: MedicalProfile = { bloodType: 'O+', conditions: [], allergies: [] };

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

const locations = (getCurrentLocation: LocationRepository['getCurrentLocation']) => ({
  getAccess: async () => 'granted' as const,
  requestPermission: async () => 'granted' as const,
  getCurrentLocation: jest.fn(getCurrentLocation),
  enableServices: async () => undefined,
  openAppSettings: async () => undefined,
});
const profiles = (getMedicalProfile: MedicalProfileRepository['getMedicalProfile']) => ({ getMedicalProfile: jest.fn(getMedicalProfile) });
const settle = () => act(async () => undefined);

describe('usePatientHome', () => {
  it('loads the location and the medical profile', async () => {
    const locationRepository = locations(async () => location);
    const medicalProfileRepository = profiles(async () => profile);
    const { result } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));

    expect(result.current.location.state).toEqual({ status: 'checking' });
    expect(result.current.medicalProfile).toEqual({ status: 'loading' });
    await settle();

    expect(result.current.location.state).toEqual({ status: 'ready', location });
    expect(result.current.medicalProfile).toEqual({ status: 'success', data: profile });
  });

  it('keeps the profile when only the location fails, and retries just that', async () => {
    const locationRepository = locations(async () => location);
    locationRepository.getCurrentLocation.mockRejectedValueOnce(new Error('gps'));
    const medicalProfileRepository = profiles(async () => profile);
    const { result } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));
    await settle();

    expect(result.current.location.state).toEqual({ status: 'notFound' });
    expect(result.current.medicalProfile).toEqual({ status: 'success', data: profile });

    await act(() => result.current.location.retry());

    expect(result.current.location.state).toEqual({ status: 'ready', location });
    expect(medicalProfileRepository.getMedicalProfile).toHaveBeenCalledTimes(1);
  });

  it('keeps the location when only the profile fails, and retries just that', async () => {
    const locationRepository = locations(async () => location);
    const medicalProfileRepository = { getMedicalProfile: jest.fn(async () => profile).mockRejectedValueOnce(new Error('network')) };
    const { result } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));
    await settle();

    expect(result.current.medicalProfile).toEqual({ status: 'error' });
    act(() => result.current.retryMedicalProfile());
    await settle();

    expect(result.current.medicalProfile).toEqual({ status: 'success', data: profile });
    expect(locationRepository.getCurrentLocation).toHaveBeenCalledTimes(1);
  });

  it('only keeps the profile of the latest attempt', async () => {
    const first = deferred<MedicalProfile>();
    const medicalProfileRepository = { getMedicalProfile: jest.fn(async () => profile).mockReturnValueOnce(first.promise) };
    const locationRepository = locations(async () => location);
    const { result } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));

    act(() => result.current.retryMedicalProfile());
    expect(result.current.medicalProfile).toEqual({ status: 'loading' });
    await settle();
    await act(async () => first.resolve({ conditions: ['Antigua'], allergies: [] }));

    expect(result.current.medicalProfile).toEqual({ status: 'success', data: profile });
  });

  it('starts again and ignores the previous profile when the repository is replaced', async () => {
    const old = deferred<MedicalProfile>();
    const locationRepository = locations(async () => location);
    const { result, rerender } = renderHook(
      ({ source }: { source: MedicalProfileRepository }) => usePatientHome(locationRepository, source),
      { initialProps: { source: profiles(() => old.promise) as MedicalProfileRepository } },
    );

    rerender({ source: profiles(() => new Promise(() => undefined)) });
    await act(async () => old.resolve(profile));

    expect(result.current.medicalProfile).toEqual({ status: 'loading' });
  });

  it('ignores a profile that arrives after unmount', async () => {
    const pending = deferred<MedicalProfile>();
    const locationRepository = locations(async () => location);
    const medicalProfileRepository = profiles(() => pending.promise);
    const { result, unmount } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));
    await settle();

    unmount();
    await act(async () => pending.reject(new Error('late')));

    expect(result.current.medicalProfile).toEqual({ status: 'loading' });
  });
});
