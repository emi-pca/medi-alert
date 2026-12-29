import { SessionError } from '../application/models/SessionError';
import { STATIC_EXPIRING_DOCUMENT, staticRestoreFailureDocuments, staticTokensFor } from './authStaticRepository';
import { sessionStaticRepository } from './sessionStaticRepository';

const PATIENT = '1000000001';

async function captureReason(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(SessionError);
    return (error as SessionError).reason;
  }
  throw new Error('The call was expected to fail');
}

describe('sessionStaticRepository', () => {
  it('renews the tokens issued at sign-in', async () => {
    const { idToken, refreshToken } = staticTokensFor(PATIENT);

    await expect(sessionStaticRepository.refresh({ idToken, refreshToken })).resolves.toEqual({
      accessToken: `static-access-token.${PATIENT}`,
      idToken: `static-id-token.${PATIENT}`,
      refreshToken: `static-refresh-token.${PATIENT}`,
      accessTokenExpiresAt: '2099-01-01T00:00:00.000Z',
    });
  });

  it.each([
    ['an unknown refresh token', { idToken: `static-id-token.${PATIENT}`, refreshToken: 'other' }],
    ['tokens of different accounts', { idToken: 'static-id-token.2000000001', refreshToken: `static-refresh-token.${PATIENT}` }],
    ['an access token used as refresh token', { idToken: `static-id-token.${PATIENT}`, refreshToken: `static-access-token.${PATIENT}` }],
    ['the account that always expires', { idToken: `static-id-token.${STATIC_EXPIRING_DOCUMENT}`, refreshToken: `static-refresh-token.${STATIC_EXPIRING_DOCUMENT}` }],
  ])('rejects %s as an expired session', async (_, tokens) => {
    await expect(captureReason(sessionStaticRepository.refresh(tokens))).resolves.toBe('expired');
  });

  it.each(['network', 'server'] as const)('fails the first renewal with a %s failure and then renews', async (reason) => {
    const tokens = staticTokensFor(staticRestoreFailureDocuments[reason]);

    await expect(captureReason(sessionStaticRepository.refresh(tokens))).resolves.toBe(reason);
    await expect(sessionStaticRepository.refresh(tokens)).resolves.toMatchObject({ accessToken: tokens.accessToken });
  });

  it('returns the user and role of the access token without contact data', async () => {
    await expect(sessionStaticRepository.getCurrentUser(`static-access-token.${PATIENT}`)).resolves.toEqual({
      id: `static-${PATIENT}`,
      firstName: 'Paciente',
      lastName: 'De Prueba',
      role: 'patient',
    });
    await expect(sessionStaticRepository.getCurrentUser('static-access-token.3000000001')).resolves.toMatchObject({ role: 'unsupported' });
  });

  it('rejects an unknown access token as an expired session', async () => {
    await expect(captureReason(sessionStaticRepository.getCurrentUser('static-access-token.9999999999'))).resolves.toBe('expired');
  });

  it('revokes the tokens issued at sign-in, also for the expiring account', async () => {
    for (const document of [PATIENT, STATIC_EXPIRING_DOCUMENT]) {
      const { idToken, refreshToken } = staticTokensFor(document);
      await expect(sessionStaticRepository.revoke({ idToken, refreshToken })).resolves.toBeUndefined();
    }
  });

  it.each([
    ['an unknown refresh token', { idToken: `static-id-token.${PATIENT}`, refreshToken: 'other' }],
    ['tokens of different accounts', { idToken: 'static-id-token.2000000001', refreshToken: `static-refresh-token.${PATIENT}` }],
  ])('rejects revoking %s as an expired session', async (_, tokens) => {
    await expect(captureReason(sessionStaticRepository.revoke(tokens))).resolves.toBe('expired');
  });
});
