// Copyright (c) 2026, Emily Machuca

/**
 * Public HTTP error contract returned by the Backend.
 *
 * The optional `error` field is preserved because framework exceptions do not
 * all provide the same response fields.
 */
export type HttpErrorResponse = {
  statusCode: number;
  error?: string;
  messages: string[];
};
