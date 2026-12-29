import { createInMemorySessionStorage, type SessionStorage, type StoredSessionTokens } from '@/core/session';
import { createSessionManager, RENEW_BEFORE_EXPIRY_MS } from './createSessionManager';
import type { AccountUser, AuthenticatedSession, SessionTokens } from './models/AuthModels';
import { SessionError } from './models/SessionError';
import type { SessionRepository } from './ports/SessionRepository';

const NOW = Date.parse('2026-12-17T12:00:00.000Z');
const LATER = '2026-12-17T13:00:00.000Z';
const stored: StoredSessionTokens = { idToken: 'stored-id', refreshToken: 'stored-refresh' };

const tokens = (suffix: string, expiresAt = LATER): SessionTokens => ({
  accessToken: `access-${suffix}`,
  idToken: `id-${suffix}`,
  refreshToken: `refresh-${suffix}`,
  accessTokenExpiresAt: expiresAt,
});

const user = (role: AccountUser['role'] = 'patient'): AccountUser => ({ id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role });
const session = (expiresAt = LATER): AuthenticatedSession => ({
  user: { id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role: 'patient' },
  tokens: tokens('signed-in', expiresAt),
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function createRepository(overrides: Partial<SessionRepository> = {}): jest.Mocked<SessionRepository> {
  return {
    refresh: jest.fn(async () => tokens('renewed')),
    getCurrentUser: jest.fn(async () => user()),
    revoke: jest.fn(async () => undefined),
    ...overrides,
  } as jest.Mocked<SessionRepository>;
}

function setup({ storage = createInMemorySessionStorage(), repository = createRepository(), now = () => NOW } = {}) {
  const manager = createSessionManager({ storage, repository, now });
  const listener = jest.fn();
  manager.subscribe(listener);
  return { manager, storage, repository, listener };
}

describe('createSessionManager', () => {
  describe('restore', () => {
    it('becomes anonymous when nothing is stored', async () => {
      const { manager, repository } = setup();

      expect(manager.getState()).toEqual({ status: 'restoring' });
      await manager.restore();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
      expect(repository.refresh).not.toHaveBeenCalled();
    });

    it('renews a stored session and asks the server for the user and role', async () => {
      const { manager, storage, repository } = setup({ storage: createInMemorySessionStorage(stored) });

      await manager.restore();

      expect(repository.refresh).toHaveBeenCalledWith(stored);
      expect(repository.getCurrentUser).toHaveBeenCalledWith('access-renewed');
      expect(manager.getState()).toEqual({ status: 'authenticated', user: { ...user(), role: 'patient' } });
      await expect(storage.read()).resolves.toEqual({ idToken: 'id-renewed', refreshToken: 'refresh-renewed' });
      await expect(manager.getAccessToken()).resolves.toBe('access-renewed');
    });

    it('restores only once', async () => {
      const { manager, repository } = setup({ storage: createInMemorySessionStorage(stored) });

      await Promise.all([manager.restore(), manager.restore()]);

      expect(repository.refresh).toHaveBeenCalledTimes(1);
    });

    it('reports an expired session and clears the stored tokens when the renewal is rejected', async () => {
      const repository = createRepository({ refresh: jest.fn(async () => { throw new SessionError('expired'); }) });
      const { manager, storage } = setup({ storage: createInMemorySessionStorage(stored), repository });

      await manager.restore();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: true });
      await expect(storage.read()).resolves.toBeUndefined();
    });

    it.each(['network', 'server'] as const)('keeps the stored tokens and can be retried after a %s failure', async (reason) => {
      const repository = createRepository({ refresh: jest.fn(async () => { throw new SessionError(reason); }) });
      const { manager, storage } = setup({ storage: createInMemorySessionStorage(stored), repository });

      await manager.restore();

      expect(manager.getState()).toEqual({ status: 'unavailable', reason, retrying: false });
      await expect(storage.read()).resolves.toEqual(stored);
    });

    it('restores the session when the retry succeeds', async () => {
      const refresh = jest.fn(async () => tokens('renewed')).mockRejectedValueOnce(new SessionError('network'));
      const { manager, listener } = setup({ storage: createInMemorySessionStorage(stored), repository: createRepository({ refresh }) });
      await manager.restore();
      listener.mockClear();

      const retry = manager.retryRestore();
      expect(manager.getState()).toEqual({ status: 'unavailable', reason: 'network', retrying: true });
      await retry;

      expect(manager.getState()).toEqual({ status: 'authenticated', user: { ...user(), role: 'patient' } });
      expect(listener).toHaveBeenCalledTimes(2);
    });

    it('reports the latest reason when the retry fails too, and can be retried again', async () => {
      const refresh = jest.fn(async () => tokens('renewed'))
        .mockRejectedValueOnce(new SessionError('network'))
        .mockRejectedValueOnce(new SessionError('server'));
      const { manager } = setup({ storage: createInMemorySessionStorage(stored), repository: createRepository({ refresh }) });
      await manager.restore();

      await manager.retryRestore();
      expect(manager.getState()).toEqual({ status: 'unavailable', reason: 'server', retrying: false });

      await manager.retryRestore();
      expect(manager.getState().status).toBe('authenticated');
    });

    it('expires the session when the retry is rejected', async () => {
      const refresh = jest.fn(async () => tokens('renewed'))
        .mockRejectedValueOnce(new SessionError('network'))
        .mockRejectedValueOnce(new SessionError('expired'));
      const { manager, storage } = setup({ storage: createInMemorySessionStorage(stored), repository: createRepository({ refresh }) });
      await manager.restore();

      await manager.retryRestore();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: true });
      await expect(storage.read()).resolves.toBeUndefined();
    });

    it('runs one retry at a time and none in other states', async () => {
      const refresh = jest.fn(async () => tokens('renewed')).mockRejectedValueOnce(new SessionError('network'));
      const { manager } = setup({ storage: createInMemorySessionStorage(stored), repository: createRepository({ refresh }) });
      await manager.retryRestore();
      expect(refresh).not.toHaveBeenCalled();
      await manager.restore();

      await Promise.all([manager.retryRestore(), manager.retryRestore()]);
      expect(refresh).toHaveBeenCalledTimes(2);

      await manager.retryRestore();
      expect(refresh).toHaveBeenCalledTimes(2);
    });

    it('retries with the rotated tokens when only the user request failed', async () => {
      const refresh = jest.fn(async () => tokens('renewed'));
      const getCurrentUser = jest.fn(async () => user()).mockRejectedValueOnce(new SessionError('network'));
      const { manager } = setup({ storage: createInMemorySessionStorage(stored), repository: createRepository({ refresh, getCurrentUser }) });
      await manager.restore();

      await manager.retryRestore();

      expect(refresh).toHaveBeenLastCalledWith({ idToken: 'id-renewed', refreshToken: 'refresh-renewed' });
      expect(manager.getState().status).toBe('authenticated');
    });

    it('leaves an unexpected failure at sign-in with the latest tokens', async () => {
      const repository = createRepository({ getCurrentUser: jest.fn(async () => { throw new Error('unexpected'); }) });
      const { manager, storage } = setup({ storage: createInMemorySessionStorage(stored), repository });

      await manager.restore();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
      await expect(storage.read()).resolves.toEqual({ idToken: 'id-renewed', refreshToken: 'refresh-renewed' });
    });

    it('ends a stored session whose role has no mobile experience', async () => {
      const repository = createRepository({ getCurrentUser: jest.fn(async () => user('unsupported')) });
      const { manager, storage } = setup({ storage: createInMemorySessionStorage(stored), repository });

      await manager.restore();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
      await expect(storage.read()).resolves.toBeUndefined();
    });

    it('becomes anonymous when the storage cannot be read', async () => {
      const storage: SessionStorage = { read: jest.fn(async () => { throw new Error('locked'); }), write: jest.fn(), clear: jest.fn() };
      const { manager } = setup({ storage });

      await manager.restore();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
    });

    it('ignores a restore whose renewal completes after a sign-in', async () => {
      const started = deferred<void>();
      const pending = deferred<SessionTokens>();
      const repository = createRepository({ refresh: jest.fn(() => { started.resolve(); return pending.promise; }) });
      const { manager } = setup({ storage: createInMemorySessionStorage(stored), repository });

      const restoring = manager.restore();
      await started.promise;
      await manager.establish(session());
      pending.resolve(tokens('stale'));
      await restoring;

      expect(manager.getState()).toEqual({ status: 'authenticated', user: session().user });
      await expect(manager.getAccessToken()).resolves.toBe('access-signed-in');
    });

    it('ignores a rejected renewal that completes after a sign-in', async () => {
      const started = deferred<void>();
      const pending = deferred<SessionTokens>();
      const repository = createRepository({ refresh: jest.fn(() => { started.resolve(); return pending.promise; }) });
      const { manager, storage } = setup({ storage: createInMemorySessionStorage(stored), repository });

      const restoring = manager.restore();
      await started.promise;
      await manager.establish(session());
      pending.reject(new SessionError('expired'));
      await restoring;

      expect(manager.getState().status).toBe('authenticated');
      await expect(storage.read()).resolves.toEqual({ idToken: 'id-signed-in', refreshToken: 'refresh-signed-in' });
    });

    it('stops restoring when a sign-in happens while the storage is read', async () => {
      const { manager, repository } = setup({ storage: createInMemorySessionStorage(stored) });

      const restoring = manager.restore();
      await manager.establish(session());
      await restoring;

      expect(repository.refresh).not.toHaveBeenCalled();
      expect(manager.getState()).toEqual({ status: 'authenticated', user: session().user });
    });
  });

  describe('establish', () => {
    it('authenticates, notifies and stores only the long-lived tokens', async () => {
      const { manager, storage, listener } = setup();

      await manager.establish(session());

      expect(manager.getState()).toEqual({ status: 'authenticated', user: session().user });
      expect(listener).toHaveBeenCalled();
      await expect(storage.read()).resolves.toEqual({ idToken: 'id-signed-in', refreshToken: 'refresh-signed-in' });
    });

    it('keeps the session in memory when the storage fails', async () => {
      const storage: SessionStorage = { read: jest.fn(), write: jest.fn(async () => { throw new Error('full'); }), clear: jest.fn() };
      const { manager } = setup({ storage });

      await manager.establish(session());

      expect(manager.getState().status).toBe('authenticated');
    });
  });

  describe('access token', () => {
    it('is undefined without a session', async () => {
      const { manager, repository } = setup();

      await expect(manager.getAccessToken()).resolves.toBeUndefined();
      await expect(manager.renew()).resolves.toBeUndefined();
      expect(repository.refresh).not.toHaveBeenCalled();
    });

    it('is returned as is while it is far from expiring', async () => {
      const { manager, repository } = setup();
      await manager.establish(session());

      await expect(manager.getAccessToken()).resolves.toBe('access-signed-in');
      expect(repository.refresh).not.toHaveBeenCalled();
    });

    it.each([
      ['about to expire', new Date(NOW + RENEW_BEFORE_EXPIRY_MS).toISOString()],
      ['expired', new Date(NOW - 1).toISOString()],
      ['unreadable', 'not a date'],
    ])('is renewed first when it is %s', async (_, expiresAt) => {
      const { manager, repository, storage } = setup();
      await manager.establish(session(expiresAt));

      await expect(manager.getAccessToken()).resolves.toBe('access-renewed');

      expect(repository.refresh).toHaveBeenCalledWith({ idToken: 'id-signed-in', refreshToken: 'refresh-signed-in' });
      await expect(storage.read()).resolves.toEqual({ idToken: 'id-renewed', refreshToken: 'refresh-renewed' });
      expect(manager.getState().status).toBe('authenticated');
    });

    it('keeps the current token when a renewal fails for a transient reason', async () => {
      const repository = createRepository({ refresh: jest.fn(async () => { throw new SessionError('network'); }) });
      const { manager } = setup({ repository });
      await manager.establish(session(new Date(NOW).toISOString()));

      await expect(manager.getAccessToken()).resolves.toBe('access-signed-in');
      expect(manager.getState().status).toBe('authenticated');
    });
  });

  describe('renew', () => {
    it('shares a single renewal between concurrent callers', async () => {
      const pending = deferred<SessionTokens>();
      const repository = createRepository({ refresh: jest.fn(() => pending.promise) });
      const { manager } = setup({ repository });
      await manager.establish(session());

      const renewals = [manager.renew(), manager.renew(), manager.getAccessToken()];
      pending.resolve(tokens('shared'));

      await expect(Promise.all(renewals)).resolves.toEqual(['access-shared', 'access-shared', 'access-signed-in']);
      expect(repository.refresh).toHaveBeenCalledTimes(1);
    });

    it('starts a new renewal once the previous one finished', async () => {
      const { manager, repository } = setup();
      await manager.establish(session());

      await manager.renew();
      await manager.renew();

      expect(repository.refresh).toHaveBeenCalledTimes(2);
    });

    it('ends the session as expired when the renewal is rejected', async () => {
      const repository = createRepository({ refresh: jest.fn(async () => { throw new SessionError('expired'); }) });
      const { manager, storage } = setup({ repository });
      await manager.establish(session());

      await expect(manager.renew()).resolves.toBeUndefined();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: true });
      await expect(storage.read()).resolves.toBeUndefined();
      await expect(manager.getAccessToken()).resolves.toBeUndefined();
    });

    it('ends the session even when the storage cannot be cleared', async () => {
      const repository = createRepository({ refresh: jest.fn(async () => { throw new SessionError('expired'); }) });
      const storage: SessionStorage = { read: jest.fn(), write: jest.fn(), clear: jest.fn(async () => { throw new Error('locked'); }) };
      const { manager } = setup({ repository, storage });
      await manager.establish(session());

      await manager.renew();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: true });
    });

    it('discards a renewal that completes after a new sign-in', async () => {
      const pending = deferred<SessionTokens>();
      const repository = createRepository({ refresh: jest.fn(() => pending.promise) });
      const { manager } = setup({ repository });
      await manager.establish(session());

      const renewal = manager.renew();
      await manager.establish({ ...session(), tokens: tokens('second') });
      pending.reject(new SessionError('expired'));

      await expect(renewal).resolves.toBeUndefined();
      expect(manager.getState().status).toBe('authenticated');
      await expect(manager.getAccessToken()).resolves.toBe('access-second');
    });

    it('discards a successful renewal that completes after a new sign-in', async () => {
      const pending = deferred<SessionTokens>();
      const repository = createRepository({ refresh: jest.fn(() => pending.promise) });
      const { manager } = setup({ repository });
      await manager.establish(session());

      const renewal = manager.renew();
      await manager.establish({ ...session(), tokens: tokens('second') });
      pending.resolve(tokens('stale'));

      await expect(renewal).resolves.toBeUndefined();
      await expect(manager.getAccessToken()).resolves.toBe('access-second');
    });
  });

  describe('expiry acknowledgement', () => {
    it('clears the expired flag once and leaves other states alone', async () => {
      const repository = createRepository({ refresh: jest.fn(async () => { throw new SessionError('expired'); }) });
      const { manager, listener } = setup({ storage: createInMemorySessionStorage(stored), repository });
      manager.acknowledgeExpiry();
      expect(manager.getState()).toEqual({ status: 'restoring' });

      await manager.restore();
      listener.mockClear();
      manager.acknowledgeExpiry();
      manager.acknowledgeExpiry();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
      expect(listener).toHaveBeenCalledTimes(1);
    });
  });

  describe('signOut', () => {
    it('asks the server to revoke the tokens, then clears them from the device', async () => {
      const storage = createInMemorySessionStorage();
      const order: string[] = [];
      const clear = storage.clear.bind(storage);
      storage.clear = jest.fn(async () => {
        order.push('clear');
        await clear();
      });
      const repository = createRepository({ revoke: jest.fn(async () => { order.push('revoke'); }) });
      const { manager } = setup({ storage, repository });
      await manager.establish(session());

      await manager.signOut();

      expect(repository.revoke).toHaveBeenCalledWith({ idToken: 'id-signed-in', refreshToken: 'refresh-signed-in' });
      expect(order).toEqual(['revoke', 'clear']);
      await expect(storage.read()).resolves.toBeUndefined();
      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
      await expect(manager.getAccessToken()).resolves.toBeUndefined();
    });

    it('clears the device even when the revocation fails', async () => {
      const repository = createRepository({ revoke: jest.fn(async () => { throw new SessionError('network'); }) });
      const { manager, storage } = setup({ repository });
      await manager.establish(session());

      await manager.signOut();

      await expect(storage.read()).resolves.toBeUndefined();
      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
    });

    it('ends the session even when the storage cannot be cleared', async () => {
      const storage = createInMemorySessionStorage();
      storage.clear = jest.fn(async () => { throw new Error('keychain unavailable'); });
      const { manager } = setup({ storage });
      await manager.establish(session());

      await manager.signOut();

      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
    });

    it('only clears the device when there is no session in memory', async () => {
      const { manager, storage, repository } = setup({ storage: createInMemorySessionStorage(stored) });

      await manager.signOut();

      expect(repository.revoke).not.toHaveBeenCalled();
      await expect(storage.read()).resolves.toBeUndefined();
      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
    });

    it('discards a renewal that completes after signing out', async () => {
      const pending = deferred<SessionTokens>();
      const repository = createRepository({ refresh: jest.fn(() => pending.promise) });
      const { manager, storage } = setup({ repository });
      await manager.establish(session());

      const renewal = manager.renew();
      await manager.signOut();
      pending.resolve(tokens('late'));

      await expect(renewal).resolves.toBeUndefined();
      await expect(storage.read()).resolves.toBeUndefined();
      expect(manager.getState()).toEqual({ status: 'anonymous', expired: false });
    });

    it('keeps a session started while the revocation was pending', async () => {
      const pending = deferred<void>();
      const repository = createRepository({ revoke: jest.fn(() => pending.promise) });
      const { manager, storage } = setup({ repository });
      await manager.establish(session());

      const signingOut = manager.signOut();
      const next = { ...session(), tokens: tokens('next') };
      await manager.establish(next);
      pending.resolve();
      await signingOut;

      expect(manager.getState()).toEqual({ status: 'authenticated', user: next.user });
      await expect(storage.read()).resolves.toEqual({ idToken: 'id-next', refreshToken: 'refresh-next' });
    });

    it('keeps a session started while the device was cleared', async () => {
      const storage = createInMemorySessionStorage();
      const cleared = deferred<void>();
      const clear = storage.clear.bind(storage);
      storage.clear = jest.fn(async () => {
        await clear();
        await cleared.promise;
      });
      const { manager } = setup({ storage });
      await manager.establish(session());

      const signingOut = manager.signOut();
      await Promise.resolve();
      await Promise.resolve();
      const next = { ...session(), tokens: tokens('next') };
      await manager.establish(next);
      cleared.resolve();
      await signingOut;

      expect(manager.getState()).toEqual({ status: 'authenticated', user: next.user });
    });
  });

  it('stops notifying after unsubscribe', async () => {
    const { manager } = setup();
    const listener = jest.fn();
    const unsubscribe = manager.subscribe(listener);

    unsubscribe();
    await manager.restore();

    expect(listener).not.toHaveBeenCalled();
  });

  it('never writes to the console, even on failures', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) => jest.spyOn(console, method).mockImplementation(() => undefined));
    try {
      const repository = createRepository({ refresh: jest.fn(async () => { throw new SessionError('expired', { cause: new Error('access-secret') }); }) });
      const { manager } = setup({ storage: createInMemorySessionStorage(stored), repository });
      await manager.restore();
      await manager.establish(session(new Date(NOW).toISOString()));
      await manager.getAccessToken();
      await manager.establish(session());
      await manager.signOut();

      spies.forEach((spy) => expect(spy).not.toHaveBeenCalled());
    } finally {
      spies.forEach((spy) => spy.mockRestore());
    }
  });
});
