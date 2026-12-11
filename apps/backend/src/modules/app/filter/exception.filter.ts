// Copyright (c) 2026, Emily Machuca

import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';

/**
 * Standard API error response structure.
 *
 * This type represents the normalized shape of error responses
 * returned by the API to clients.
 *
 * It is intentionally minimal and consistent to:
 * - simplify client-side error handling,
 * - avoid leaking internal implementation details,
 * - support predictable error rendering across consumers.
 */
type HttpErrorResponse = {
  /**
   * A short, machine-readable error identifier.
   *
   * This value can be used by clients to distinguish error categories
   * or map errors to localized messages.
   *
   * This field is optional to allow flexibility when only
   * human-readable messages are returned.
   */
  error?: string;

  /**
   * One or more human-readable error messages describing the failure.
   *
   * These messages are safe to expose to clients and should not
   * contain sensitive or internal details.
   */
  messages: string[];

  /**
   * The HTTP status code associated with the error response.
   */
  statusCode: number;
};

/**
 * Global application exception filter.
 *
 * This filter intercepts all uncaught exceptions thrown during HTTP
 * request handling and transforms them into a normalized
 * {@link ErrorResponse} structure.
 *
 * Responsibilities:
 * - convert framework and application exceptions into a consistent
 *   API error format,
 * - prevent leakage of internal error details,
 * - provide safe, user-facing error messages,
 * - ensure predictable HTTP responses across the application.
 *
 * This filter is intended to be registered globally and acts as the
 * final error-handling boundary before responses are sent to clients.
 */
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  // MARK: - ExceptionFilter

  catch(exception: unknown, host: ArgumentsHost) {
    const httpArgumentHost = host.switchToHttp();
    const response = httpArgumentHost.getResponse<Response>();

    // TODO: I10N
    let errorResponse: HttpErrorResponse;

    if (exception instanceof HttpException) {
      const body = exception.getResponse();

      errorResponse = {
        statusCode: exception.getStatus(),
        error: this.extractError(body),
        messages: this.normalizeBodyMessages(body),
      };
    } else {
      errorResponse = {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'InternalServerError',
        messages: ['The service is temporarily unavailable.'],
      };
    }

    return response.status(errorResponse.statusCode).json(errorResponse);
  }

  // MARK: - Private methods

  private normalizeBodyMessages(body: unknown): string[] {
    if (typeof body === 'string') {
      return [body].map((message) => message.replace(/^[a-zA-Z0-9_.]+\./, ''));
    }

    if (typeof body === 'object' && body !== null) {
      const message = this.extractMessage(body);

      const messages = Array.isArray(message) ? message : [String(message)];

      return messages.map((item) => String(item).replace(/^[a-zA-Z0-9_.]+\./, ''));
    }

    return ['The service is temporarily unavailable.'];
  }

  private extractError(body: unknown): string | undefined {
    if (typeof body === 'object' && body !== null && 'error' in body) {
      const error = body.error;
      return typeof error === 'string' ? error : undefined;
    }

    return undefined;
  }

  private extractMessage(body: object): unknown {
    return 'message' in body ? body.message : '';
  }
}
