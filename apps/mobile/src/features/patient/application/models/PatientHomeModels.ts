/** Medical data the person chose to register; every field may be missing. */
export type MedicalProfile = {
  bloodType?: string;
  conditions: string[];
  allergies: string[];
};
