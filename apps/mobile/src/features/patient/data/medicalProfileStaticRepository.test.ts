import { medicalProfileStaticRepository } from './medicalProfileStaticRepository';

describe('medicalProfileStaticRepository', () => {
  it('returns a medical profile that says it is not real', async () => {
    const profile = await medicalProfileStaticRepository.getMedicalProfile();

    expect(profile?.conditions).toEqual(['Condición de prueba']);
  });
});
