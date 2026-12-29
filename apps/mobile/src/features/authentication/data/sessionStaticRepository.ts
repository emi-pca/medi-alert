import { HttpError } from '@/core/http';
import type { SessionRepository } from '../application/ports/SessionRepository';
import { STATIC_EXPIRING_DOCUMENT, staticAccounts, staticRestoreFailureDocuments, staticTokensFor, staticUserFor } from './authStaticRepository';
import type { AuthenticationTokenResponseDto, RefreshTokenRequestDto, UserResponseDto } from './SignInResponseDto';
import { mapTokenResponse, mapUserResponse, toSessionError } from './signInResponseMapper';

const TOKEN_PATTERN = /^static-(access|id|refresh)-token\.(\d+)$/;

function accountFor(token: string, kind: 'access' | 'id' | 'refresh') {
  const match = TOKEN_PATTERN.exec(token);
  if (!match || match[1] !== kind) return undefined;
  return staticAccounts.find((account) => account.documentNumber === match[2]);
}

function unauthorized() {
  return new HttpError('unauthorized', { status: 401, messages: ['Invalid or expired token.'] });
}

/** Accounts that already failed since the app was opened. */
const failedOnce = new Set<string>();

/** Fails the first renewal of the accounts in `staticRestoreFailureDocuments`. */
function failFirstRenewal(documentNumber: string) {
  if (failedOnce.has(documentNumber)) return;
  failedOnce.add(documentNumber);
  if (documentNumber === staticRestoreFailureDocuments.network) throw new HttpError('network');
  if (documentNumber === staticRestoreFailureDocuments.server) {
    throw new HttpError('server', { status: 500, code: 'INTERNAL_ERROR', messages: ['Internal server error.'] });
  }
}

/** Simulated `POST /refresh-token`. */
function refreshTokens({ idToken, refreshToken }: RefreshTokenRequestDto): AuthenticationTokenResponseDto {
  const account = accountFor(refreshToken, 'refresh');
  if (!account || accountFor(idToken, 'id') !== account || account.documentNumber === STATIC_EXPIRING_DOCUMENT) {
    throw unauthorized();
  }
  failFirstRenewal(account.documentNumber);
  return staticTokensFor(account.documentNumber);
}

/** Simulated `GET /users/me`. */
function currentUser(accessToken: string): UserResponseDto {
  const account = accountFor(accessToken, 'access');
  if (!account) throw unauthorized();
  return staticUserFor(account);
}

/**
 * Simulated revocation. The Backend has no revocation endpoint yet (MAB-43), so
 * the request carries the stored tokens, which is what the provider needs.
 */
function revokeTokens({ idToken, refreshToken }: RefreshTokenRequestDto) {
  const account = accountFor(refreshToken, 'refresh');
  if (!account || accountFor(idToken, 'id') !== account) throw unauthorized();
}

/**
 * Simulated session renewal, identity and revocation for Sprint 1, with the
 * `POST /refresh-token` and `GET /users/me` contracts. It accepts only the
 * tokens issued by `authStaticRepository`, and rejects the renewal of the
 * account in `STATIC_EXPIRING_DOCUMENT`; the accounts in
 * `staticRestoreFailureDocuments` fail once and then renew. The real endpoints are integrated in
 * MAF-58.
 */
export const sessionStaticRepository: SessionRepository = {
  async refresh(tokens) {
    try {
      return mapTokenResponse(refreshTokens(tokens), tokens.refreshToken);
    } catch (cause) {
      throw toSessionError(cause);
    }
  },

  async getCurrentUser(accessToken) {
    try {
      return mapUserResponse(currentUser(accessToken));
    } catch (cause) {
      throw toSessionError(cause);
    }
  },

  async revoke(tokens) {
    try {
      revokeTokens(tokens);
    } catch (cause) {
      throw toSessionError(cause);
    }
  },
};
