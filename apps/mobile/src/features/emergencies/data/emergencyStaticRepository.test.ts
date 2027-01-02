import type { EmergencyRequest } from '../application/models/EmergencyModels';
import { createEmergencyStaticRepository } from './emergencyStaticRepository';

const request: EmergencyRequest = { recipient: 'self', location: { latitude: 1, longitude: 2, accuracyMeters: 8 } };

describe('emergencyStaticRepository', () => {
  it('creates an emergency recognizable as simulated', async () => {
    await expect(createEmergencyStaticRepository().createEmergency(request, 'request-1')).resolves.toEqual({ id: 'static-emergency-1' });
  });

  it('creates a single emergency per request identifier', async () => {
    const repository = createEmergencyStaticRepository();

    const [first, repeated] = await Promise.all([repository.createEmergency(request, 'request-1'), repository.createEmergency(request, 'request-1')]);
    const other = await repository.createEmergency(request, 'request-2');

    expect(repeated).toEqual(first);
    expect(other).not.toEqual(first);
  });
});
