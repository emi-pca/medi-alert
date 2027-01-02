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
