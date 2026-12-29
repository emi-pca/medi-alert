import { createHttpClient, DEFAULT_TIMEOUT_MS } from './createHttpClient';
import { HttpError, type HttpErrorKind } from './HttpError';

const BASE_URL = 'https://api.example.test/';

function jsonResponse(status: number, body?: unknown) {
  return new Response(body === undefined ? '' : JSON.stringify(body), { status });
}

type FetchArguments = [input: RequestInfo | URL, init?: RequestInit];

function fetchDouble(implementation?: (...args: FetchArguments) => Promise<Response>) {
  return jest.fn<Promise<Response>, FetchArguments>(implementation);
}

function createFetchDouble(response: Response) {
  return fetchDouble(() => Promise.resolve(response));
}

async function captureError(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    return error as HttpError;
  }
  throw new Error('The request was expected to fail');
}

describe('createHttpClient', () => {
  afterEach(() => jest.useRealTimers());

  it('sends JSON to the joined URL and returns the parsed body', async () => {
    const fetchSpy = createFetchDouble(jsonResponse(201, { id: 'fictitious-id' }));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy });

    await expect(client.post('/sign-in', { email: 'persona@example.test' })).resolves.toEqual({ id: 'fictitious-id' });

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe('https://api.example.test/sign-in');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{"email":"persona@example.test"}');
    expect(init?.headers).toEqual({ Accept: 'application/json', 'Content-Type': 'application/json' });
  });

  it.each([
    ['get', 'GET'],
    ['put', 'PUT'],
    ['patch', 'PATCH'],
  ] as const)('exposes %s as %s', async (method, verb) => {
    const fetchSpy = createFetchDouble(jsonResponse(200, { ok: true }));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy });

    await client[method]('users/me');

    expect(fetchSpy.mock.calls[0][0]).toBe('https://api.example.test/users/me');
    expect(fetchSpy.mock.calls[0][1]?.method).toBe(verb);
  });

  it('omits the body and content type when there is no body, and returns undefined for an empty response', async () => {
    const fetchSpy = createFetchDouble(new Response(null, { status: 204 }));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy });

    await expect(client.get('users/me')).resolves.toBeUndefined();
    expect(fetchSpy.mock.calls[0][1]?.body).toBeUndefined();
    expect(fetchSpy.mock.calls[0][1]?.headers).toEqual({ Accept: 'application/json' });
  });

  it('sends the access token unless the request opts out', async () => {
    const fetchSpy = fetchDouble(() => Promise.resolve(jsonResponse(200, {})));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy, getAccessToken: () => 'fictitious-token' });

    await client.get('users/me', { headers: { 'X-Trace': 'test' } });
    await client.post('sign-in', {}, { authenticated: false });

    expect(fetchSpy.mock.calls[0][1]?.headers).toEqual({ Accept: 'application/json', 'X-Trace': 'test', Authorization: 'Bearer fictitious-token' });
    expect(fetchSpy.mock.calls[1][1]?.headers).not.toHaveProperty('Authorization');
  });

  it.each<[number, HttpErrorKind]>([
    [400, 'validation'],
    [401, 'unauthorized'],
    [403, 'forbidden'],
    [404, 'unknown'],
    [409, 'conflict'],
    [422, 'validation'],
    [500, 'server'],
    [503, 'server'],
  ])('maps status %i to %s and keeps the contract messages', async (status, kind) => {
    const fetchSpy = createFetchDouble(jsonResponse(status, { statusCode: status, error: 'Error', messages: ['Detail.'] }));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy });

    const error = await captureError(client.get('resource'));

    expect(error).toBeInstanceOf(HttpError);
    expect(error.kind).toBe(kind);
    expect(error.status).toBe(status);
    expect(error.messages).toEqual(['Detail.']);
  });

  it.each([
    ['plain text', new Response('Bad gateway', { status: 502 })],
    ['JSON outside the contract', jsonResponse(502, { message: 'Bad gateway' })],
    ['messages that are not text', jsonResponse(502, { statusCode: 502, messages: [1] })],
  ])('keeps the status kind and no messages when the error body is %s', async (_, response) => {
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: createFetchDouble(response) });

    const error = await captureError(client.get('resource'));

    expect(error.kind).toBe('server');
    expect(error.messages).toEqual([]);
  });

  it.each([
    ['the stable code', { code: 'INVALID_CREDENTIALS' }, 'INVALID_CREDENTIALS'],
    ['no code when it is absent', {}, undefined],
    ['no code when it is not text', { code: 7 }, undefined],
  ])('keeps %s of the error contract', async (_, extra, code) => {
    const body = { statusCode: 401, error: 'Unauthorized', messages: ['Detail.'], ...extra };
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: createFetchDouble(jsonResponse(401, body)) });

    const error = await captureError(client.get('resource'));

    expect(error.code).toBe(code);
    expect(error.messages).toEqual(['Detail.']);
  });

  it('reports a successful response with a body that is not JSON as unknown', async () => {
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: createFetchDouble(new Response('<html>', { status: 200 })) });

    const error = await captureError(client.get('resource'));

    expect(error.kind).toBe('unknown');
    expect(error.status).toBe(200);
  });

  it('reports a rejected fetch as a network error', async () => {
    const cause = new TypeError('Network request failed');
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchDouble(() => Promise.reject(cause)) });

    const error = await captureError(client.get('resource'));

    expect(error.kind).toBe('network');
    expect(error.status).toBeUndefined();
    expect(error.cause).toBe(cause);
  });

  it('aborts the request and reports a timeout when the limit expires', async () => {
    jest.useFakeTimers();
    const fetchSpy = fetchDouble((_url, init) => new Promise<Response>((_, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    }));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy, timeoutMs: 1_000 });

    const pending = captureError(client.get('resource'));
    await jest.advanceTimersByTimeAsync(1_000);
    const error = await pending;

    expect(error.kind).toBe('timeout');
    expect(fetchSpy.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });

  it('uses a 15 second timeout by default', async () => {
    jest.useFakeTimers();
    const fetchSpy = fetchDouble((_url, init) => new Promise<Response>((_, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    }));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy });

    const pending = captureError(client.get('resource'));
    await jest.advanceTimersByTimeAsync(DEFAULT_TIMEOUT_MS - 1);
    expect(fetchSpy.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await jest.advanceTimersByTimeAsync(1);

    expect(DEFAULT_TIMEOUT_MS).toBe(15_000);
    expect((await pending).kind).toBe('timeout');
  });

  it('notifies an unauthorized response only when an access token was sent', async () => {
    const onUnauthorized = jest.fn();
    const fetchSpy = fetchDouble(() => Promise.resolve(jsonResponse(401, { statusCode: 401, error: 'Unauthorized', messages: [] })));
    const withToken = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy, getAccessToken: () => 'fictitious-token', onUnauthorized });
    const withoutToken = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy, getAccessToken: () => undefined, onUnauthorized });

    const error = await captureError(withToken.get('users/me'));
    await captureError(withoutToken.get('users/me'));
    await captureError(withToken.post('sign-in', {}, { authenticated: false }));

    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledWith(error);
  });

  it('waits for an asynchronous access token', async () => {
    const fetchSpy = fetchDouble(() => Promise.resolve(jsonResponse(200, {})));
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy, getAccessToken: async () => 'renewed-ahead-token' });

    await client.get('users/me');

    expect(fetchSpy.mock.calls[0][1]?.headers).toHaveProperty('Authorization', 'Bearer renewed-ahead-token');
  });

  it('retries once with the token returned after a 401', async () => {
    const fetchSpy = fetchDouble()
      .mockResolvedValueOnce(jsonResponse(401, { statusCode: 401, error: 'Unauthorized', messages: [] }))
      .mockResolvedValueOnce(jsonResponse(200, { id: 'me' }));
    const onUnauthorized = jest.fn(async () => 'renewed-token');
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy, getAccessToken: () => 'expired-token', onUnauthorized });

    await expect(client.get('users/me')).resolves.toEqual({ id: 'me' });

    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[1][1]?.headers).toHaveProperty('Authorization', 'Bearer renewed-token');
  });

  it('does not retry a second time when the renewed token is also rejected', async () => {
    const fetchSpy = fetchDouble(() => Promise.resolve(jsonResponse(401, { statusCode: 401, error: 'Unauthorized', messages: [] })));
    const onUnauthorized = jest.fn(async () => 'renewed-token');
    const client = createHttpClient({ baseUrl: BASE_URL, fetch: fetchSpy, getAccessToken: () => 'expired-token', onUnauthorized });

    const error = await captureError(client.get('users/me'));

    expect(error.kind).toBe('unauthorized');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('keeps other failures without asking for a renewal', async () => {
    const onUnauthorized = jest.fn();
    const client = createHttpClient({
      baseUrl: BASE_URL,
      fetch: createFetchDouble(jsonResponse(403, { statusCode: 403, error: 'Forbidden', messages: [] })),
      getAccessToken: () => 'fictitious-token',
      onUnauthorized,
    });

    expect((await captureError(client.get('users/me'))).kind).toBe('forbidden');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('never puts bodies or tokens in the error message', async () => {
    const client = createHttpClient({
      baseUrl: BASE_URL,
      fetch: createFetchDouble(jsonResponse(400, { statusCode: 400, error: 'Bad Request', messages: ['secret-detail'] })),
      getAccessToken: () => 'fictitious-token',
    });

    const error = await captureError(client.post('sign-in', { password: 'fictitious-password' }));

    expect(error.message).toBe('HTTP request failed: validation (400)');
  });

  it('uses the global fetch when none is injected', async () => {
    const original = globalThis.fetch;
    const globalFetch = fetchDouble(() => Promise.resolve(jsonResponse(200, { ok: true })));
    globalThis.fetch = globalFetch;
    try {
      await expect(createHttpClient({ baseUrl: BASE_URL }).get('health')).resolves.toEqual({ ok: true });
    } finally {
      globalThis.fetch = original;
    }
    expect(globalFetch).toHaveBeenCalledTimes(1);
  });
});
