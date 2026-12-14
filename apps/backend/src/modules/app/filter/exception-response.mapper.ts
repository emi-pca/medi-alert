// Copyright (c) 2026, Emily Machuca

import { mapPrismaException } from '@integrations/database/database-error.mapper';
import {
  DatabaseEntityConflictError,
  DatabaseEntityNotFoundError,
  DatabaseInternalError,
  DatabaseInvalidQueryError,
  DatabaseMissingRequiredValueError,
  DatabaseNullConstraintViolationError,
} from '@integrations/database';
import { I18nService } from '@modules/i18n/i18n.service';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  ConfirmSignupError,
  InvalidCodeError,
  InvalidCredentialsError,
  InvalidParametersError,
  InvalidPasswordError,
  NewPasswordRequiredError,
  UserIsNotConfirmedError,
} from '@integrations/auth';
import {
  InactiveUserError as AuthenticationInactiveUserError,
  PendingUserConfirmationError,
  PhoneAlreadyRegisteredError,
  UnauthorizedError,
  UserAlreadyRegisteredError,
  UserNotFoundError as AuthenticationUserNotFoundError,
} from '@modules/authentication/services/error/authentication-service-error';
import {
  UserNotFoundError as UserNotFoundServiceError,
  UserStatusUnchangedError,
} from '@modules/users/service/error/user.error';
import {
  InsuranceProviderNotFoundError,
  PatientAlreadyExistsError,
  PatientUserNotFoundError,
  PatientUserRoleMismatchError,
  PatientUserStatusInvalidError,
} from '@modules/patients/service/error/patient.error';
import { HttpErrorResponse } from './http-error-response';

/** Result of mapping an exception, including whether safe diagnostics are needed. */
export type ExceptionMapping = {
  response: HttpErrorResponse;
  shouldLog: boolean;
};

/**
 * Maps framework, application, domain, and persistence failures to the public
 * HTTP error contract.
 *
 * The mapper owns classification and status/message selection. It does not
 * write responses or log exceptions, keeping those responsibilities in the
 * global filter.
 */
@Injectable()
export class ExceptionResponseMapper {
  /**
   * @param i18n - Localized message provider used for existing public errors.
   */
  constructor(private readonly i18n: I18nService) {}

  /**
   * Classifies one thrown value and returns a safe response description.
   *
   * @param exception - The value propagated through NestJS request handling.
   * @returns A normalized response and a safe logging decision.
   */
  map(exception: unknown): ExceptionMapping {
    const persistenceException = mapPrismaException(exception);
    const classifiedException = persistenceException ?? exception;

    if (classifiedException instanceof HttpException) {
      return { response: this.fromHttpException(classifiedException), shouldLog: false };
    }

    const knownMapping = this.mapKnownException(classifiedException);

    if (knownMapping) return knownMapping;

    return {
      response: this.internalServerError(),
      shouldLog: true,
    };
  }

  /** Maps known application and infrastructure errors without exposing causes. */
  private mapKnownException(exception: unknown): ExceptionMapping | null {
    if (exception instanceof ConfirmSignupError) {
      return this.response(HttpStatus.BAD_REQUEST, 'Bad Request', [
        this.i18n.authentication.confirmSignUpFailed(),
      ]);
    }

    if (exception instanceof InvalidParametersError || exception instanceof InvalidPasswordError) {
      return this.response(HttpStatus.BAD_REQUEST, 'Bad Request', [
        this.i18n.common.requestCouldNotBeProcessed(),
      ]);
    }

    if (exception instanceof NewPasswordRequiredError) {
      return this.response(HttpStatus.FORBIDDEN, 'Forbidden', [
        this.i18n.authentication.newPasswordRequired(),
      ]);
    }

    if (exception instanceof UserIsNotConfirmedError) {
      return this.response(HttpStatus.FORBIDDEN, 'Forbidden', [
        this.i18n.authentication.accountNotConfirmed(),
      ]);
    }

    if (exception instanceof AuthenticationInactiveUserError) {
      return this.response(HttpStatus.UNAUTHORIZED, 'Unauthorized', [
        this.i18n.authentication.inactiveUser(),
      ]);
    }

    if (exception instanceof PendingUserConfirmationError) {
      return this.response(HttpStatus.UNAUTHORIZED, 'Unauthorized', [
        this.i18n.authentication.verifyYourAccount(),
      ]);
    }

    if (exception instanceof PhoneAlreadyRegisteredError) {
      return this.response(HttpStatus.UNAUTHORIZED, 'Unauthorized', [
        this.i18n.authentication.phoneNumberAlreadyRegistered(),
      ]);
    }

    if (
      exception instanceof InvalidCodeError ||
      exception instanceof InvalidCredentialsError ||
      exception instanceof UnauthorizedError
    ) {
      return this.response(HttpStatus.UNAUTHORIZED, 'Unauthorized', [
        this.i18n.authentication.invalidCredentials(),
      ]);
    }

    if (exception instanceof UserAlreadyRegisteredError) {
      return this.response(HttpStatus.UNAUTHORIZED, 'Unauthorized', [
        this.i18n.authentication.userAlreadyExists(),
      ]);
    }

    if (exception instanceof AuthenticationUserNotFoundError) {
      return this.response(HttpStatus.UNAUTHORIZED, 'Unauthorized', [
        this.i18n.authentication.userNotFound(),
      ]);
    }

    if (exception instanceof UserNotFoundServiceError) {
      return this.response(HttpStatus.NOT_FOUND, 'Not Found', [this.i18n.user.userNotFound()]);
    }

    if (exception instanceof UserStatusUnchangedError) {
      return this.response(HttpStatus.BAD_REQUEST, 'Bad Request', [
        this.i18n.user.userStatusUnchanged(),
      ]);
    }

    if (exception instanceof PatientUserNotFoundError) {
      return this.response(HttpStatus.NOT_FOUND, 'Not Found', ['Patient user was not found.']);
    }

    if (exception instanceof PatientUserRoleMismatchError) {
      return this.response(HttpStatus.FORBIDDEN, 'Forbidden', [
        'The user does not have the required patient role.',
      ]);
    }

    if (exception instanceof PatientUserStatusInvalidError) {
      return this.response(HttpStatus.BAD_REQUEST, 'Bad Request', [
        'The patient user is not eligible for this operation.',
      ]);
    }

    if (exception instanceof PatientAlreadyExistsError) {
      return this.response(HttpStatus.CONFLICT, 'Conflict', [
        'The patient profile already exists.',
      ]);
    }

    if (exception instanceof InsuranceProviderNotFoundError) {
      return this.response(HttpStatus.NOT_FOUND, 'Not Found', [
        'Insurance provider was not found.',
      ]);
    }

    if (exception instanceof DatabaseEntityConflictError) {
      return this.response(HttpStatus.CONFLICT, 'Conflict', [
        'A record with the same unique identifier already exists.',
      ]);
    }

    if (
      exception instanceof DatabaseMissingRequiredValueError ||
      exception instanceof DatabaseNullConstraintViolationError
    ) {
      return this.response(HttpStatus.BAD_REQUEST, 'Bad Request', [
        'The request contains an invalid or missing value.',
      ]);
    }

    if (exception instanceof DatabaseEntityNotFoundError) {
      return this.response(HttpStatus.NOT_FOUND, 'Not Found', [
        'The requested resource was not found.',
      ]);
    }

    if (
      exception instanceof DatabaseInvalidQueryError ||
      exception instanceof DatabaseInternalError
    ) {
      return {
        response: this.internalServerError(),
        shouldLog: true,
      };
    }

    return null;
  }

  /** Normalizes a framework exception while preserving its status and fields. */
  private fromHttpException(exception: HttpException): HttpErrorResponse {
    const body = exception.getResponse();
    const messages = this.extractMessages(body, exception.getStatus());
    const error = this.extractError(body);

    return error
      ? { statusCode: exception.getStatus(), error, messages }
      : { statusCode: exception.getStatus(), messages };
  }

  /** Extracts only string messages from a framework response body. */
  private extractMessages(body: unknown, statusCode: number): string[] {
    if (typeof body === 'string') return [body];

    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = body.message;
      const messages = Array.isArray(message) ? message : [message];
      const strings = messages.filter((item): item is string => typeof item === 'string');

      if (strings.length > 0) return strings;
    }

    return [this.defaultMessage(statusCode)];
  }

  /** Extracts the optional framework error label without serializing objects. */
  private extractError(body: unknown): string | undefined {
    if (typeof body === 'object' && body !== null && 'error' in body) {
      return typeof body.error === 'string' ? body.error : undefined;
    }

    return undefined;
  }

  /** Creates a normalized known-error mapping. */
  private response(statusCode: number, error: string, messages: string[]): ExceptionMapping {
    return { response: { statusCode, error, messages }, shouldLog: false };
  }

  /** Creates the safe fallback used for unexpected failures. */
  private internalServerError(): HttpErrorResponse {
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      messages: ['The service is temporarily unavailable.'],
    };
  }

  /** Provides a safe fallback message for an HTTP status without exposing input. */
  private defaultMessage(statusCode: number): string {
    return statusCode >= 500
      ? 'The service is temporarily unavailable.'
      : 'The request could not be processed.';
  }
}
