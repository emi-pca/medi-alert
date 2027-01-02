import type { EmergencyRequest } from '../application/models/EmergencyModels';
import { createEmergencyStaticRepository } from './emergencyStaticRepository';

const request: EmergencyRequest = { type: 'accident', recipient: 'self', location: { latitude: 1, longitude: 2, accuracyMeters: 8, address: 'Calle Ficticia 1' } };
const create = () => createEmergencyStaticRepository(() => new Date('2027-01-02T15:00:00.000Z'));

describe('emergencyStaticRepository', () => {
  it('has no active emergency until one is created', async () => {
    await expect(create().getActiveEmergency()).resolves.toBeUndefined();
  });

  it('keeps searching with what was sent, recognizable as simulated and without the coordinates', async () => {
    const repository = create();

    await expect(repository.createEmergency(request, 'request-1')).resolves.toEqual({ id: 'static-emergency-1' });

    await expect(repository.getActiveEmergency()).resolves.toEqual({
      id: 'static-emergency-1', code: 'E-0001', status: 'searching', requestedAt: '2027-01-02T15:00:00.000Z', type: 'accident', address: 'Calle Ficticia 1',
    });
  });

  it('creates a single emergency per request identifier, also after cancelling it', async () => {
    const repository = create();
    const [first, repeated] = await Promise.all([repository.createEmergency(request, 'request-1'), repository.createEmergency(request, 'request-1')]);
    expect(repeated).toEqual(first);

    await repository.cancelEmergency(first.id);

    await expect(repository.createEmergency(request, 'request-1')).resolves.toEqual(first);
    await expect(repository.getActiveEmergency()).resolves.toBeUndefined();
  });

  it('keeps a single active emergency until it is cancelled', async () => {
    const repository = create();
    const first = await repository.createEmergency(request, 'request-1');
    await expect(repository.createEmergency(request, 'request-2')).resolves.toEqual(first);

    await repository.cancelEmergency(first.id);
    await repository.cancelEmergency(first.id);
    const second = await repository.createEmergency(request, 'request-3');
    await repository.cancelEmergency(first.id);

    expect(second).toEqual({ id: 'static-emergency-2' });
    await expect(repository.getActiveEmergency()).resolves.toMatchObject(second);
  });
});
