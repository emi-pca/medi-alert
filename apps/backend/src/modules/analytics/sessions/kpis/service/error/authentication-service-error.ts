// Copyright (c) 2026, Emily Machuca

export abstract class AnalyticsServiceError extends Error {
  // MARK: - Properties

  /**
   * A machine-readable error code identifying the type of
   * authentication service error.
   */
  abstract readonly code: string;
}

/**
 * Error thrown when an authentication operation is attempted
 * for a user account that is inactive.
 *
 * An inactive account may be temporarily or permanently disabled
 * due to administrative actions, policy enforcement, or
 * security-related reasons.
 *
 * This error is raised at the authentication service layer and
 * should be translated into a forbidden access response
 * at the API boundary.
 */
export class InactiveUserError extends AnalyticsServiceError {
  // MARK: - Properties

  /**
   * A machine-readable error code identifying inactive
   * user account errors.
   */
  readonly code = 'INACTIVE_USER';
}
