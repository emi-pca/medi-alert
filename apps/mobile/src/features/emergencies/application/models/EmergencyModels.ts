import type { DeviceLocation } from '@/features/location';

export type EmergencyType = 'unresponsive' | 'breathing' | 'chestPain' | 'accident' | 'seizure' | 'diabetes' | 'other';

/** Who needs help: the person with the session, or someone next to them. */
export type EmergencyRecipient = 'self' | 'other';

/** What the person sends to ask for help. It must never be logged. */
export type EmergencyRequest = {
  /** Optional, so choosing it never delays the request. */
  type?: EmergencyType;
  recipient: EmergencyRecipient;
  location: DeviceLocation;
};

export type CreatedEmergency = { id: string };

/** Emergency in progress. More states arrive with the rest of the life cycle (MAF-32). */
export type ActiveEmergency = {
  id: string;
  /** Short code that the person can read aloud, for example `E-2421`. */
  code: string;
  status: 'searching';
  /** ISO 8601 date and time, set by the server. */
  requestedAt: string;
  type?: EmergencyType;
  address?: string;
};
