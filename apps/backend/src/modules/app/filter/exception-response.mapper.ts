// Copyright (c) 2026, MediAlert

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
  DecodeTokenError,
  InvalidCodeError,
  InvalidCredentialsError,
  InvalidParametersError,
  InvalidPasswordError,
  NewPasswordRequiredError,
  UserIsNotConfirmedError,
  RefreshTokenError,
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
  CognitoIdentityConflictError,
  CognitoIdentityLinkNotAuthorizedError,
} from '@modules/users/service/error/user.error';
import {
  InsuranceProviderNotFoundError,
  PatientAlreadyExistsError,
  PatientUserNotFoundError,
  PatientUserRoleMismatchError,
  PatientUserStatusInvalidError,
} from '@modules/patients/service/error/patient.error';
import { HttpErrorResponse } from './http-error-response';
import { ApiErrorCode, apiErrorCodeForStatus } from './api-error-code';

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
      return this.response(HttpStatus.BAD_REQUEST, ApiErrorCode.ValidationError, 'Bad Request', [
        this.i18n.authentication.confirmSignUpFailed(),
      ]);
    }

    if (exception instanceof InvalidParametersError || exception instanceof InvalidPasswordError) {
      return this.response(HttpStatus.BAD_REQUEST, ApiErrorCode.ValidationError, 'Bad Request', [
        this.i18n.common.requestCouldNotBeProcessed(),
      ]);
    }

    if (exception instanceof NewPasswordRequiredError) {
      return this.response(HttpStatus.FORBIDDEN, ApiErrorCode.AccountNotConfirmed, 'Forbidden', [
        this.i18n.authentication.newPasswordRequired(),
      ]);
    }

    if (exception instanceof UserIsNotConfirmedError) {
      return this.response(HttpStatus.FORBIDDEN, ApiErrorCode.AccountNotConfirmed, 'Forbidden', [
        this.i18n.authentication.accountNotConfirmed(),
      ]);
    }

    if (exception instanceof AuthenticationInactiveUserError) {
      return this.response(HttpStatus.UNAUTHORIZED, ApiErrorCode.Unauthenticated, 'Unauthorized', [
        this.i18n.authentication.inactiveUser(),
      ]);
    }

    if (exception instanceof PendingUserConfirmationError) {
      return this.response(HttpStatus.UNAUTHORIZED, ApiErrorCode.Unauthenticated, 'Unauthorized', [
        this.i18n.authentication.verifyYourAccount(),
      ]);
    }

    if (exception instanceof PhoneAlreadyRegisteredError) {
      return this.response(HttpStatus.CONFLICT, ApiErrorCode.RegistrationConflict, 'Conflict', [
        this.i18n.authentication.signupFailed(),
      ]);
    }

    if (
      exception instanceof InvalidCodeError ||
      exception instanceof InvalidCredentialsError ||
      exception instanceof RefreshTokenError ||
      exception instanceof DecodeTokenError ||
      exception instanceof UnauthorizedError
    ) {
      return this.response(
        HttpStatus.UNAUTHORIZED,
        ApiErrorCode.InvalidCredentials,
        'Unauthorized',
        [this.i18n.authentication.invalidCredentials()],
      );
    }

    if (exception instanceof UserAlreadyRegisteredError) {
      return this.response(HttpStatus.CONFLICT, ApiErrorCode.RegistrationConflict, 'Conflict', [
        this.i18n.authentication.signupFailed(),
      ]);
    }

    if (exception instanceof AuthenticationUserNotFoundError) {
      return this.response(
        HttpStatus.UNAUTHORIZED,
        ApiErrorCode.InvalidCredentials,
        'Unauthorized',
        [this.i18n.authentication.invalidCredentials()],
      );
    }

    if (exception instanceof UserNotFoundServiceError) {
      return this.response(HttpStatus.NOT_FOUND, ApiErrorCode.ResourceNotFound, 'Not Found', [
        this.i18n.user.userNotFound(),
      ]);
    }

    if (exception instanceof UserStatusUnchangedError) {
      return this.response(HttpStatus.BAD_REQUEST, ApiErrorCode.ValidationError, 'Bad Request', [
        this.i18n.user.userStatusUnchanged(),
      ]);
    }

    if (exception instanceof PatientUserNotFoundError) {
      return this.response(HttpStatus.NOT_FOUND, ApiErrorCode.ResourceNotFound, 'Not Found', [
        this.i18n.patient.userNotFound(),
      ]);
    }

    if (exception instanceof PatientUserRoleMismatchError) {
      return this.response(HttpStatus.FORBIDDEN, ApiErrorCode.Forbidden, 'Forbidden', [
        this.i18n.patient.roleMismatch(),
      ]);
    }

    if (exception instanceof PatientUserStatusInvalidError) {
      return this.response(HttpStatus.BAD_REQUEST, ApiErrorCode.ValidationError, 'Bad Request', [
        this.i18n.patient.statusInvalid(),
      ]);
    }

    if (exception instanceof PatientAlreadyExistsError) {
      return this.response(HttpStatus.CONFLICT, ApiErrorCode.PatientAlreadyExists, 'Conflict', [
        this.i18n.patient.alreadyExists(),
      ]);
    }

    if (exception instanceof InsuranceProviderNotFoundError) {
      return this.response(HttpStatus.NOT_FOUND, ApiErrorCode.ResourceNotFound, 'Not Found', [
        this.i18n.patient.insuranceProviderNotFound(),
      ]);
    }

    if (exception instanceof CognitoIdentityConflictError) {
      return this.response(HttpStatus.CONFLICT, ApiErrorCode.CognitoIdentityConflict, 'Conflict', [
        this.i18n.common.conflict(),
      ]);
    }

    if (exception instanceof CognitoIdentityLinkNotAuthorizedError) {
      return this.response(HttpStatus.FORBIDDEN, ApiErrorCode.Forbidden, 'Forbidden', [
        this.i18n.common.forbidden(),
      ]);
    }

    if (exception instanceof DatabaseEntityConflictError) {
      return this.response(HttpStatus.CONFLICT, ApiErrorCode.Conflict, 'Conflict', [
        this.i18n.common.conflict(),
      ]);
    }

    if (
      exception instanceof DatabaseMissingRequiredValueError ||
      exception instanceof DatabaseNullConstraintViolationError
    ) {
      return this.response(HttpStatus.BAD_REQUEST, ApiErrorCode.ValidationError, 'Bad Request', [
        this.i18n.common.validationError(),
      ]);
    }

    if (exception instanceof DatabaseEntityNotFoundError) {
      return this.response(HttpStatus.NOT_FOUND, ApiErrorCode.ResourceNotFound, 'Not Found', [
        this.i18n.common.resourceNotFound(),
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

    return {
      statusCode: exception.getStatus(),
      code: apiErrorCodeForStatus(exception.getStatus()),
      ...(error ? { error } : {}),
      messages,
    };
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
  private response(
    statusCode: number,
    code: ApiErrorCode,
    error: string,
    messages: string[],
  ): ExceptionMapping {
    return { response: { statusCode, code, error, messages }, shouldLog: false };
  }

  /** Creates the safe fallback used for unexpected failures. */
  private internalServerError(): HttpErrorResponse {
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: ApiErrorCode.InternalError,
      error: 'Internal Server Error',
      messages: ['The service is temporarily unavailable.'],
    };
  }

  /** Provides a safe fallback message for an HTTP status without exposing input. */
  private defaultMessage(statusCode: number): string {
    if (statusCode >= 500) {
      return this.i18n.common.serviceUnavailable();
    }

    switch (statusCode) {
      case 401:
        return this.i18n.common.unauthenticated();
      case 403:
        return this.i18n.common.forbidden();
      case 404:
        return this.i18n.common.resourceNotFound();
      case 409:
        return this.i18n.common.conflict();
      case 422:
        return this.i18n.common.unprocessableEntity();
      case 429:
        return this.i18n.common.rateLimited();
      default:
        return this.i18n.common.validationError();
    }
  }
}
