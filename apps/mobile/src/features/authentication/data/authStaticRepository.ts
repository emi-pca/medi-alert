import { HttpError } from '@/core/http';
import type { DocumentType, SignInCredentials } from '../application/models/AuthModels';
import type { AuthRepository } from '../application/ports/AuthRepository';
import type { RoleTypeDto, SignInResponseDto } from './SignInResponseDto';
import { mapSignInResponse, toSignInError } from './signInResponseMapper';

/** Password shared by every fictitious account below. */
export const STATIC_PASSWORD = 'Prueba123';

type StaticAccount = {
  documentType: DocumentType;
  documentNumber: string;
  roleType: RoleTypeDto;
  firstName: string;
  lastName: string;
};

export const staticAccounts: readonly StaticAccount[] = [
  { documentType: 'CC', documentNumber: '1000000001', roleType: 'PATIENT', firstName: 'Paciente', lastName: 'De Prueba' },
  { documentType: 'CC', documentNumber: '2000000001', roleType: 'PARAMEDIC', firstName: 'Paramédico', lastName: 'De Prueba' },
  { documentType: 'CC', documentNumber: '3000000001', roleType: 'DRIVER', firstName: 'Conductor', lastName: 'De Prueba' },
];

/** Document numbers that simulate transport failures, to check those states on a device. */
export const staticFailureDocuments = {
  network: '9000000001',
  server: '9000000002',
} as const;

function respond({ documentType, documentNumber, password }: SignInCredentials): SignInResponseDto {
  if (documentNumber === staticFailureDocuments.network) {
    throw new HttpError('network');
  }
  if (documentNumber === staticFailureDocuments.server) {
    throw new HttpError('server', { status: 500, messages: ['Internal server error.'] });
  }

  const account = staticAccounts.find((candidate) => candidate.documentType === documentType && candidate.documentNumber === documentNumber);
  if (!account || password !== STATIC_PASSWORD) {
    throw new HttpError('unauthorized', { status: 401, messages: ['Incorrect username or password.'] });
  }

  return {
    user: {
      id: `static-${account.documentNumber}`,
      email: `${account.documentNumber}@example.test`,
      firstName: account.firstName,
      lastName: account.lastName,
      phone: '+570000000000',
      roleType: account.roleType,
    },
    token: {
      accessToken: 'static-access-token',
      expiresIn: '2099-01-01T00:00:00.000Z',
      idToken: 'static-id-token',
      refreshToken: 'static-refresh-token',
    },
  };
}

/**
 * Simulated sign-in for Sprint 1. It answers with the `POST /sign-in` contract
 * and the Backend error contract, so it fails the way the real endpoint does;
 * the real endpoint is integrated in MAF-58.
 */
export const authStaticRepository: AuthRepository = {
  async signIn(credentials) {
    try {
      return mapSignInResponse(respond(credentials));
    } catch (cause) {
      throw toSignInError(cause);
    }
  },
};
