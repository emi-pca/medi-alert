// Copyright (c) 2026, Emily Machuca

/**
 * Normalized payload returned after decoding an access or ID token.
 */
export type AccessTokenPayload = {
  /**
   * Token expiration timestamp (ISO 8601).
   */
  expiresIn: string;

  /**
   * Username representation used by the application (email).
   */
  username: string;
};
