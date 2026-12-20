// Copyright (c) 2026, MediAlert

/** Stable, language-independent error identifiers exposed by the HTTP API. */
export const ApiErrorCode = {
  ValidationError: 'VALIDATION_ERROR',
  Unauthenticated: 'UNAUTHENTICATED',
  Forbidden: 'FORBIDDEN',
  ResourceNotFound: 'RESOURCE_NOT_FOUND',
  Conflict: 'CONFLICT',
  UnprocessableEntity: 'UNPROCESSABLE_ENTITY',
  RateLimited: 'RATE_LIMITED',
  InternalError: 'INTERNAL_ERROR',
  InvalidCredentials: 'INVALID_CREDENTIALS',
  AccountNotConfirmed: 'ACCOUNT_NOT_CONFIRMED',
  RegistrationConflict: 'REGISTRATION_CONFLICT',
  PatientAlreadyExists: 'PATIENT_ALREADY_EXISTS',
  CognitoIdentityConflict: 'COGNITO_IDENTITY_CONFLICT',
} as const;

export type ApiErrorCode = (typeof ApiErrorCode)[keyof typeof ApiErrorCode];

/** Maps a public HTTP status to the generic API code used as its fallback. */
export function apiErrorCodeForStatus(statusCode: number): ApiErrorCode {
  switch (statusCode) {
    case 400:
      return ApiErrorCode.ValidationError;
    case 401:
      return ApiErrorCode.Unauthenticated;
    case 403:
      return ApiErrorCode.Forbidden;
    case 404:
      return ApiErrorCode.ResourceNotFound;
    case 409:
      return ApiErrorCode.Conflict;
    case 422:
      return ApiErrorCode.UnprocessableEntity;
    case 429:
      return ApiErrorCode.RateLimited;
    default:
      return statusCode >= 500 ? ApiErrorCode.InternalError : ApiErrorCode.ValidationError;
  }
}
