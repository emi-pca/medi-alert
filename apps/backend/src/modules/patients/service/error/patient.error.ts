// Copyright (c) 2026, Emily Machuca

/**
 * Base class for all patient service–level errors.
 */
export abstract class PatientServiceError extends Error {
  abstract readonly code: string;
}

export class PatientUserNotFoundError extends PatientServiceError {
  readonly code = 'PATIENT_USER_NOT_FOUND';
}

export class PatientUserRoleMismatchError extends PatientServiceError {
  readonly code = 'PATIENT_USER_ROLE_MISMATCH';
}

export class PatientUserStatusInvalidError extends PatientServiceError {
  readonly code = 'PATIENT_USER_STATUS_INVALID';
}

export class PatientAlreadyExistsError extends PatientServiceError {
  readonly code = 'PATIENT_ALREADY_EXISTS';
}

export class InsuranceProviderNotFoundError extends PatientServiceError {
  readonly code = 'INSURANCE_PROVIDER_NOT_FOUND';
}
