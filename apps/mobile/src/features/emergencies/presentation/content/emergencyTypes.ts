import type { IconName } from '@/design-system';
import type { EmergencyType } from '../../application/models/EmergencyModels';

/** Texts and icons of the Magic Patterns reference. */
export const emergencyTypes: Record<EmergencyType, { label: string; icon: IconName }> = {
  unresponsive: { label: 'No responde', icon: 'heartRate' },
  breathing: { label: 'No puede respirar', icon: 'breathing' },
  chestPain: { label: 'Dolor en el pecho', icon: 'activity' },
  accident: { label: 'Accidente o caída', icon: 'bone' },
  seizure: { label: 'Convulsión o desmayo', icon: 'brain' },
  diabetes: { label: 'Crisis de diabetes', icon: 'bloodType' },
  other: { label: 'Otro / No sé', icon: 'help' },
};
