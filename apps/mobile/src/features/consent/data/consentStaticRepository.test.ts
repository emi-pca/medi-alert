import { createConsentStaticRepository } from './consentStaticRepository';

describe('consentStaticRepository', () => {
  it('registers the accepted version with the date and time of the server', async () => {
    const repository = createConsentStaticRepository(() => new Date('2026-12-29T20:00:00.000Z'));

    await expect(repository.accept('v1')).resolves.toEqual({
      id: 'static-consent-1',
      version: 'v1',
      acceptedAt: '2026-12-29T20:00:00.000Z',
    });
  });

  it('gives every acceptance its own identifier', async () => {
    const repository = createConsentStaticRepository();

    const first = await repository.accept('v1');
    const second = await repository.accept('v1');

    expect(second.id).not.toBe(first.id);
  });
});
