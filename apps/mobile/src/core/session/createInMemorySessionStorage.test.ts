import { createInMemorySessionStorage } from './createInMemorySessionStorage';

const tokens = { idToken: 'fictitious-id-token', refreshToken: 'fictitious-refresh-token' };

describe('createInMemorySessionStorage', () => {
  it('starts empty or with the given tokens', async () => {
    await expect(createInMemorySessionStorage().read()).resolves.toBeUndefined();
    await expect(createInMemorySessionStorage(tokens).read()).resolves.toEqual(tokens);
  });

  it('writes, reads copies and clears', async () => {
    const storage = createInMemorySessionStorage();

    await storage.write(tokens);
    const read = await storage.read();
    read!.idToken = 'changed';

    await expect(storage.read()).resolves.toEqual(tokens);
    await storage.clear();
    await expect(storage.read()).resolves.toBeUndefined();
  });
});
