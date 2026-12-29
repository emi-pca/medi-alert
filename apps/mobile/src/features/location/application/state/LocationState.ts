import type { DeviceLocation } from '../models/LocationModels';

export type LocationState =
  | { status: 'checking' }
  | { status: 'permissionNeeded' }
  | { status: 'permissionDenied' }
  | { status: 'servicesOff' }
  | { status: 'locating' }
  | { status: 'ready'; location: DeviceLocation }
  | { status: 'notFound' };
