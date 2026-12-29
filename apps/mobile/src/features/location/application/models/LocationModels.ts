/** Position of the device. It is kept in memory only and must never be logged. */
export type DeviceLocation = {
  latitude: number;
  longitude: number;
  /** Radius, in meters, in which the person actually is. */
  accuracyMeters: number;
  /** Street address shown to the person; missing when it could not be looked up, for example offline. */
  address?: string;
};

/**
 * What the app may do about the location: `undetermined` while the person can
 * still be asked, `denied` when only the settings can change it, and
 * `servicesOff` when the device itself has the location turned off.
 */
export type LocationAccess = 'granted' | 'undetermined' | 'denied' | 'servicesOff';
