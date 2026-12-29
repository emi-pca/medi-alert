import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';
import { ADDRESS_TIMEOUT_MS, locationDeviceRepository } from './locationDeviceRepository';

jest.mock('expo-location', () => ({
  Accuracy: { High: 4 },
  hasServicesEnabledAsync: jest.fn(),
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
  enableNetworkProviderAsync: jest.fn(),
}));

const device = jest.mocked(Location);
const originalOS = Platform.OS;
const setOS = (value: string) => Object.defineProperty(Platform, 'OS', { value, configurable: true });
const permission = (granted: boolean, canAskAgain: boolean) => ({ granted, canAskAgain }) as Location.LocationPermissionResponse;
const position = (accuracy: number | null) => ({ coords: { latitude: 1, longitude: 2, accuracy }, timestamp: 0 }) as Location.LocationObject;
const place = (fields: Partial<Location.LocationGeocodedAddress>) => [fields as Location.LocationGeocodedAddress];

beforeEach(() => {
  jest.resetAllMocks();
  device.hasServicesEnabledAsync.mockResolvedValue(true);
  device.getCurrentPositionAsync.mockResolvedValue(position(8));
  device.reverseGeocodeAsync.mockResolvedValue(place({ street: 'Calle Ficticia 1', streetNumber: '2-3' }));
});

afterEach(() => {
  setOS(originalOS);
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('locationDeviceRepository', () => {
  it.each([
    [permission(true, true), 'granted'],
    [permission(false, true), 'undetermined'],
    [permission(false, false), 'denied'],
  ])('reads the access without asking', async (response, access) => {
    device.getForegroundPermissionsAsync.mockResolvedValue(response);

    await expect(locationDeviceRepository.getAccess()).resolves.toBe(access);
    expect(device.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
  });

  it('reports the GPS first, because iOS also denies the permission while it is off', async () => {
    device.hasServicesEnabledAsync.mockResolvedValue(false);
    device.getForegroundPermissionsAsync.mockResolvedValue(permission(false, false));

    await expect(locationDeviceRepository.getAccess()).resolves.toBe('servicesOff');
  });

  it.each([
    [permission(true, true), 'granted'],
    [permission(false, true), 'denied'],
    [permission(false, false), 'denied'],
  ])('takes a refusal as denied even if it could ask again', async (response, access) => {
    device.requestForegroundPermissionsAsync.mockResolvedValue(response);

    await expect(locationDeviceRepository.requestPermission()).resolves.toBe(access);
  });

  it('returns the position with its address', async () => {
    await expect(locationDeviceRepository.getCurrentLocation()).resolves.toEqual({
      latitude: 1, longitude: 2, accuracyMeters: 8, address: 'Calle Ficticia 1 #2-3',
    });
  });

  it.each([
    [{ street: 'Calle Ficticia 1', streetNumber: '#2-3' }, 'Calle Ficticia 1 #2-3'],
    [{ street: 'Calle Ficticia 1', streetNumber: null }, 'Calle Ficticia 1'],
    [{ street: null, streetNumber: null, name: 'Parque Ficticio' }, 'Parque Ficticio'],
    [{ street: null, streetNumber: null, name: null }, undefined],
  ])('writes the address of %j', async (fields, address) => {
    device.reverseGeocodeAsync.mockResolvedValue(place(fields));

    expect((await locationDeviceRepository.getCurrentLocation()).address).toBe(address);
  });

  it('keeps the position when the address is unknown or cannot be looked up', async () => {
    device.reverseGeocodeAsync.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error('offline'));

    await expect(locationDeviceRepository.getCurrentLocation()).resolves.toMatchObject({ latitude: 1, address: undefined });
    await expect(locationDeviceRepository.getCurrentLocation()).resolves.toMatchObject({ latitude: 1, address: undefined });
  });

  it('does not wait long for the address', async () => {
    jest.useFakeTimers();
    device.reverseGeocodeAsync.mockReturnValue(new Promise(() => undefined));

    const result = locationDeviceRepository.getCurrentLocation();
    await jest.advanceTimersByTimeAsync(ADDRESS_TIMEOUT_MS);

    await expect(result).resolves.toMatchObject({ latitude: 1, address: undefined });
  });

  it('rejects a position of unknown accuracy, which cannot guide anyone', async () => {
    device.getCurrentPositionAsync.mockResolvedValue(position(null));

    await expect(locationDeviceRepository.getCurrentLocation()).rejects.toThrow('accuracy');
  });

  it('turns on the GPS with the system dialog on Android and the settings on iOS', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    setOS('android');
    await locationDeviceRepository.enableServices();
    expect(device.enableNetworkProviderAsync).toHaveBeenCalledTimes(1);
    expect(openSettings).not.toHaveBeenCalled();

    setOS('ios');
    await locationDeviceRepository.enableServices();
    expect(device.enableNetworkProviderAsync).toHaveBeenCalledTimes(1);
    expect(openSettings).toHaveBeenCalledTimes(1);
  });

  it('opens the settings of the app', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);

    await locationDeviceRepository.openAppSettings();

    expect(openSettings).toHaveBeenCalledTimes(1);
  });
});
