import { isHttpError, type HttpErrorKind } from './HttpError';

/**
 * State shared by the whole app that a failure leads to: no connection, server
 * error or expired session. `unknown` has no shared state; the feature decides.
 */
export type HttpFailureReason = 'network' | 'server' | 'expired' | 'unknown';

const reasons: Record<HttpErrorKind, HttpFailureReason> = {
  network: 'network',
  timeout: 'network',
  server: 'server',
  unauthorized: 'expired',
  forbidden: 'unknown',
  validation: 'unknown',
  conflict: 'unknown',
  unknown: 'unknown',
};

/**
 * Single translation of a request failure into a shared state. The `data`
 * layer of a feature starts from it and only adds what its use case changes;
 * for example, a `401` during sign-in means wrong credentials.
 */
export function httpFailureReason(cause: unknown): HttpFailureReason {
  return isHttpError(cause) ? reasons[cause.kind] : 'unknown';
}
