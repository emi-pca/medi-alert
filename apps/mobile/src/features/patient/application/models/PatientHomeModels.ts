export type PatientLocation = {
  /** Address shown to the person. */
  address: string;
  /** Radius, in meters, in which the person actually is. */
  accuracyMeters: number;
};

/** Medical data the person chose to register; every field may be missing. */
export type MedicalProfile = {
  bloodType?: string;
  conditions: string[];
  allergies: string[];
};
