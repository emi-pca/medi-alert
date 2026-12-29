import { HttpError, httpErrorKindFromStatus, type HttpErrorDetails } from './HttpError';

export const DEFAULT_TIMEOUT_MS = 15_000;

export type HttpClientOptions = {
  /** Absolute API URL, already validated by the composition root. */
  baseUrl: string;
  /** Current access token, renewed ahead of expiry by the session; sent as a Bearer header when present. */
  getAccessToken?: () => string | undefined | Promise<string | undefined>;
  /**
   * Called when a request that carried an access token receives a `401`.
   * Returning a renewed token retries the request once with it (ADR-002).
   */
  onUnauthorized?: (error: HttpError) => void | string | undefined | Promise<string | undefined>;
  timeoutMs?: number;
  /** Replaceable in tests; defaults to the global `fetch`. */
  fetch?: typeof fetch;
};

export type HttpRequestOptions = {
  headers?: Readonly<Record<string, string>>;
  /** `false` omits the access token, for endpoints such as sign-in. Default: `true`. */
  authenticated?: boolean;
};

export interface HttpClient {
  get<T>(path: string, options?: HttpRequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T>;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

/**
 * Minimal JSON client over `fetch` (ADR-001). Every failure becomes an
 * `HttpError`; successful responses are returned as parsed JSON, or
 * `undefined` when the body is empty. Nothing is logged.
 */
export function createHttpClient({
  baseUrl,
  getAccessToken,
  onUnauthorized,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  fetch: fetchImplementation = (...args) => globalThis.fetch(...args),
}: HttpClientOptions): HttpClient {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(method: Method, path: string, body: unknown, options: HttpRequestOptions = {}): Promise<T> {
    const token = options.authenticated === false ? undefined : await getAccessToken?.();
    try {
      return await send<T>(method, path, body, options, token);
    } catch (error) {
      if (!(error instanceof HttpError) || error.kind !== 'unauthorized' || !token || !onUnauthorized) throw error;
      const renewed = await onUnauthorized(error);
      if (!renewed) throw error;
      return send<T>(method, path, body, options, renewed);
    }
  }

  async function send<T>(method: Method, path: string, body: unknown, options: HttpRequestOptions, token: string | undefined): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const controller = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    let response: Response;
    let text: string;
    try {
      response = await fetchImplementation(`${root}/${path.replace(/^\/+/, '')}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      text = await response.text();
    } catch (cause) {
      throw new HttpError(timedOut ? 'timeout' : 'network', { cause });
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      throw new HttpError(httpErrorKindFromStatus(response.status), {
        status: response.status,
        ...contractDetails(text),
      });
    }

    if (text.length === 0) return undefined as T;
    try {
      return JSON.parse(text) as T;
    } catch (cause) {
      throw new HttpError('unknown', { status: response.status, cause });
    }
  }

  return {
    get: (path, options) => request('GET', path, undefined, options),
    post: (path, body, options) => request('POST', path, body, options),
    put: (path, body, options) => request('PUT', path, body, options),
    patch: (path, body, options) => request('PATCH', path, body, options),
  };
}

/** Reads `code` and `messages` from the Backend error contract `{ statusCode, code, error, messages[] }`. */
function contractDetails(text: string): Pick<HttpErrorDetails, 'code' | 'messages'> {
  try {
    const parsed: unknown = JSON.parse(text);
    if (
      typeof parsed === 'object' && parsed !== null
      && 'statusCode' in parsed && typeof parsed.statusCode === 'number'
      && 'messages' in parsed && Array.isArray(parsed.messages)
      && parsed.messages.every((message: unknown) => typeof message === 'string')
    ) {
      const code = 'code' in parsed && typeof parsed.code === 'string' ? parsed.code : undefined;
      return { code, messages: parsed.messages };
    }
  } catch {
    // A body that is not JSON keeps the kind given by the status.
  }
  return {};
}
