import type { SignInCredentials } from '../application/models/AuthModels';
import { SignInError } from '../application/models/SignInError';
import { authStaticRepository, STATIC_PASSWORD, staticAccounts, staticFailureDocuments } from './authStaticRepository';

const credentials = (overrides: Partial<SignInCredentials> = {}): SignInCredentials => ({
  role: 'patient',
  documentType: 'CC',
  documentNumber: '1000000001',
  password: STATIC_PASSWORD,
  ...overrides,
});

async function captureReason(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (error) {
    expect(error).toBeInstanceOf(SignInError);
    return (error as SignInError).reason;
  }
  throw new Error('The sign-in was expected to fail');
}

describe('authStaticRepository', () => {
  it.each([
    ['1000000001', 'patient'],
    ['2000000001', 'paramedic'],
    ['3000000001', 'unsupported'],
    ['1000000002', 'patient'],
  ])('signs in account %s with the role reported by the contract (%s)', async (documentNumber, role) => {
    const account = await authStaticRepository.signIn(credentials({ documentNumber }));

    expect(account.user.role).toBe(role);
    expect(account.user).not.toHaveProperty('email');
    expect(account.tokens).toEqual({
      accessToken: `static-access-token.${documentNumber}`,
      idToken: `static-id-token.${documentNumber}`,
      refreshToken: `static-refresh-token.${documentNumber}`,
      accessTokenExpiresAt: '2099-01-01T00:00:00.000Z',
    });
  });

  it('reports the server role even when another role is selected', async () => {
    const account = await authStaticRepository.signIn(credentials({ role: 'paramedic' }));

    expect(account.user.role).toBe('patient');
  });

  it.each([
    ['a wrong password', credentials({ password: 'Otra1234' })],
    ['an unknown document', credentials({ documentNumber: '1234567890' })],
    ['another document type', credentials({ documentType: 'TI' })],
  ])('rejects %s as invalid credentials', async (_, attempt) => {
    await expect(captureReason(authStaticRepository.signIn(attempt))).resolves.toBe('invalidCredentials');
  });

  it.each([
    [staticFailureDocuments.network, 'network'],
    [staticFailureDocuments.server, 'server'],
  ])('simulates a transport failure for document %s', async (documentNumber, reason) => {
    await expect(captureReason(authStaticRepository.signIn(credentials({ documentNumber })))).resolves.toBe(reason);
  });

  it('uses only fictitious data', () => {
    staticAccounts.forEach((account) => expect(account.lastName).toBe('De Prueba'));
  });
});
