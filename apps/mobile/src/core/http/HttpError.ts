/**
 * Failure categories shared by every HTTP consumer (ADR-001). Features map a
 * kind to their own Spanish message; the Backend texts are never shown as is.
 */
export type HttpErrorKind =
  | 'network'
  | 'timeout'
  | 'unauthorized'
  | 'forbidden'
  | 'validation'
  | 'conflict'
  | 'server'
  | 'unknown';

export type HttpErrorDetails = {
  /** HTTP status, absent when no response arrived. */
  status?: number;
  /** Stable `code` of the Backend error contract, for client logic. */
  code?: string;
  /** `messages` of the Backend error contract, empty when the body does not follow it. */
  messages?: readonly string[];
  cause?: unknown;
};

/** Typed failure of an HTTP request. Its message never includes bodies, headers or tokens. */
export class HttpError extends Error {
  override readonly name = 'HttpError';
  readonly status?: number;
  readonly code?: string;
  readonly messages: readonly string[];

  constructor(readonly kind: HttpErrorKind, { status, code, messages = [], cause }: HttpErrorDetails = {}) {
    super(status === undefined ? `HTTP request failed: ${kind}` : `HTTP request failed: ${kind} (${status})`, { cause });
    this.status = status;
    this.code = code;
    this.messages = messages;
  }
}

export function isHttpError(value: unknown): value is HttpError {
  return value instanceof HttpError;
}

/** Maps an unsuccessful HTTP status to its kind. */
export function httpErrorKindFromStatus(status: number): HttpErrorKind {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 400 || status === 422) return 'validation';
  if (status === 409) return 'conflict';
  if (status >= 500 && status <= 599) return 'server';
  return 'unknown';
}
