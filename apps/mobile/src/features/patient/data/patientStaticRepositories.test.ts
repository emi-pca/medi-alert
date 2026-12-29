import { locationStaticRepository } from './locationStaticRepository';
import { medicalProfileStaticRepository } from './medicalProfileStaticRepository';

describe('patient static repositories', () => {
  it('returns a location that says it is not real', async () => {
    const { address, accuracyMeters } = await locationStaticRepository.getCurrentLocation();

    expect(address).toContain('de prueba');
    expect(accuracyMeters).toBeGreaterThan(0);
  });

  it('returns a medical profile that says it is not real', async () => {
    const profile = await medicalProfileStaticRepository.getMedicalProfile();

    expect(profile?.conditions).toEqual(['Condición de prueba']);
  });
});
