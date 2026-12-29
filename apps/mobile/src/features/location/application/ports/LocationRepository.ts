import type { DeviceLocation, LocationAccess } from '../models/LocationModels';

export interface LocationRepository {
  /** Reads the current access without asking the person. */
  getAccess(): Promise<LocationAccess>;
  /** Shows the system question. Explain first what the location is for. */
  requestPermission(): Promise<LocationAccess>;
  /** Rejects when the device cannot find its position. */
  getCurrentLocation(): Promise<DeviceLocation>;
  /** Asks the person to turn on the location of the device, or takes them to where it is done. */
  enableServices(): Promise<void>;
  /** Opens the settings of this app, where a denied permission can be given. */
  openAppSettings(): Promise<void>;
}
