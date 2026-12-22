// Copyright (c) 2026, MediAlert

/**
 * Normalized payload returned after decoding an access or ID token.
 */
export type AccessTokenPayload = {
  /**
   * Stable, provider-validated Cognito subject used for local identity lookup.
   */
  sub: string;

  /**
   * Token expiration timestamp (ISO 8601).
   */
  expiresIn: string;

  /**
   * Username representation used by the application (email).
   */
  username: string;

  sessionId?: string;
};
