// Copyright (c) 2026, MediAlert

import { ApiErrorCode } from './api-error-code';

/** Public, backward-compatible HTTP error contract returned by the Backend. */
export type HttpErrorResponse = {
  statusCode: number;
  /** Stable identifier for client logic; never localized. */
  code: ApiErrorCode;
  /** Deprecated framework label retained for existing Mobile consumers. */
  error?: string;
  /** Safe, localized user-facing messages. */
  messages: string[];
};
