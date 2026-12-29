import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';
import type { LocationRepository } from '../application/ports/LocationRepository';
import { withTimeout } from '../application/withTimeout';

/** The position is what matters, so the address gets little time. */
export const ADDRESS_TIMEOUT_MS = 4_000;

function formatAddress(place: Location.LocationGeocodedAddress | undefined) {
  if (!place?.street) return place?.name ?? undefined;
  return place.streetNumber ? `${place.street} #${place.streetNumber.replace(/^#/, '')}` : place.street;
}

/** Looked up by the map service of the system; missing when it is offline or slow. */
async function findAddress(coordinates: { latitude: number; longitude: number }) {
  try {
    const [place] = await withTimeout(Location.reverseGeocodeAsync(coordinates), ADDRESS_TIMEOUT_MS);
    return formatAddress(place);
  } catch {
    return undefined;
  }
}

/** Real location of the device, only while the app is in use. */
export const locationDeviceRepository: LocationRepository = {
  async getAccess() {
    // First, because iOS also reports the permission as denied while the location is off.
    if (!(await Location.hasServicesEnabledAsync())) return 'servicesOff';
    const { granted, canAskAgain } = await Location.getForegroundPermissionsAsync();
    if (granted) return 'granted';
    return canAskAgain ? 'undetermined' : 'denied';
  },

  async requestPermission() {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    return granted ? 'granted' : 'denied';
  },

  async getCurrentLocation() {
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      // The app asks to turn on the GPS only when the person chooses to.
      mayShowUserSettingsDialog: false,
    });
    const { latitude, longitude, accuracy } = coords;
    if (accuracy === null) throw new Error('Position without accuracy');
    return { latitude, longitude, accuracyMeters: accuracy, address: await findAddress({ latitude, longitude }) };
  },

  async enableServices() {
    // iOS has no dialog for this and does not let apps open the screen of the GPS.
    if (Platform.OS === 'android') await Location.enableNetworkProviderAsync();
    else await Linking.openSettings();
  },

  async openAppSettings() {
    await Linking.openSettings();
  },
};
