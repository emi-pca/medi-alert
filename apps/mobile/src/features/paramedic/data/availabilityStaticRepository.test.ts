import { createAvailabilityStaticRepository } from './availabilityStaticRepository';

describe('availabilityStaticRepository', () => {
  it('starts available and keeps the last change', async () => {
    const repository = createAvailabilityStaticRepository();
    await expect(repository.getAvailability()).resolves.toBe(true);

    await repository.updateAvailability(false);
    await expect(repository.getAvailability()).resolves.toBe(false);

    await repository.updateAvailability(true);
    await expect(repository.getAvailability()).resolves.toBe(true);
  });
});
