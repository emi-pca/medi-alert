// Copyright (c) 2026, MediAlert

import { ArgumentsHost, Catch, ExceptionFilter, Injectable, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { ExceptionResponseMapper } from './exception-response.mapper';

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
@Catch()
@Injectable()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  /**
   * @param responseMapper - Classifier and public response mapper.
   */
  constructor(private readonly responseMapper: ExceptionResponseMapper) {}

  /**
   * Handles one exception at the final HTTP boundary.
   *
   * @param exception - The value propagated by a controller, pipe, guard, or
   * integration.
   * @param host - NestJS request context used to obtain the HTTP response.
   * @returns The response object after the normalized body is written.
   */
  catch(exception: unknown, host: ArgumentsHost): Response {
    const response = host.switchToHttp().getResponse<Response>();
    const mapping = this.responseMapper.map(exception);

    if (mapping.shouldLog) this.logUnexpectedException(exception);

    if (mapping.response.statusCode === 401) {
      response.setHeader('WWW-Authenticate', 'Bearer');
    }

    return response.status(mapping.response.statusCode).json(mapping.response);
  }

  /**
   * Logs only the exception category. Exception objects, messages, causes, and
   * stacks are intentionally excluded from logs.
   */
  private logUnexpectedException(exception: unknown): void {
    const exceptionType = exception instanceof Error ? exception.name : typeof exception;

    this.logger.error(`Unhandled exception category: ${exceptionType}`);
  }
}
