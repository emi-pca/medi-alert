import { act, renderHook } from '@testing-library/react-native';
import type { MedicalProfile, PatientLocation } from './models/PatientHomeModels';
import type { LocationRepository } from './ports/LocationRepository';
import type { MedicalProfileRepository } from './ports/MedicalProfileRepository';
import { usePatientHome } from './usePatientHome';

const location: PatientLocation = { address: 'Calle Ficticia 1', accuracyMeters: 8 };
const profile: MedicalProfile = { bloodType: 'O+', conditions: [], allergies: [] };

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

const locations = (getCurrentLocation: LocationRepository['getCurrentLocation']) => ({ getCurrentLocation: jest.fn(getCurrentLocation) });
const profiles = (getMedicalProfile: MedicalProfileRepository['getMedicalProfile']) => ({ getMedicalProfile: jest.fn(getMedicalProfile) });
const settle = () => act(async () => undefined);

describe('usePatientHome', () => {
  it('loads the location and the medical profile', async () => {
    const locationRepository = locations(async () => location);
    const medicalProfileRepository = profiles(async () => profile);
    const { result } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));

    expect(result.current.location).toEqual({ status: 'loading' });
    expect(result.current.medicalProfile).toEqual({ status: 'loading' });
    await settle();

    expect(result.current.location).toEqual({ status: 'success', data: location });
    expect(result.current.medicalProfile).toEqual({ status: 'success', data: profile });
  });

  it('keeps the profile when only the location fails, and retries just that', async () => {
    const locationRepository = { getCurrentLocation: jest.fn(async () => location).mockRejectedValueOnce(new Error('gps')) };
    const medicalProfileRepository = profiles(async () => profile);
    const { result } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));
    await settle();

    expect(result.current.location).toEqual({ status: 'error' });
    expect(result.current.medicalProfile).toEqual({ status: 'success', data: profile });

    act(() => result.current.retryLocation());
    expect(result.current.location).toEqual({ status: 'loading' });
    await settle();

    expect(result.current.location).toEqual({ status: 'success', data: location });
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

  it('only keeps the answer of the latest attempt', async () => {
    const first = deferred<PatientLocation>();
    const second = deferred<PatientLocation>();
    const locationRepository = { getCurrentLocation: jest.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise) };
    const medicalProfileRepository = profiles(async () => profile);
    const { result } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));

    act(() => result.current.retryLocation());
    await act(async () => second.resolve(location));
    await act(async () => first.resolve({ address: 'Antigua', accuracyMeters: 900 }));

    expect(result.current.location).toEqual({ status: 'success', data: location });
  });

  it('starts again and ignores the previous answer when the repository is replaced', async () => {
    const old = deferred<PatientLocation>();
    const medicalProfileRepository = profiles(async () => profile);
    const { result, rerender } = renderHook(
      ({ source }: { source: LocationRepository }) => usePatientHome(source, medicalProfileRepository),
      { initialProps: { source: locations(() => old.promise) as LocationRepository } },
    );

    rerender({ source: locations(() => new Promise(() => undefined)) });
    await act(async () => old.resolve(location));

    expect(result.current.location).toEqual({ status: 'loading' });
  });

  it('ignores an answer that arrives after unmount', async () => {
    const pending = deferred<PatientLocation>();
    const locationRepository = locations(() => pending.promise);
    const medicalProfileRepository = profiles(async () => profile);
    const { result, unmount } = renderHook(() => usePatientHome(locationRepository, medicalProfileRepository));
    await settle();

    unmount();
    await act(async () => pending.reject(new Error('late')));

    expect(result.current.location).toEqual({ status: 'loading' });
  });
});
