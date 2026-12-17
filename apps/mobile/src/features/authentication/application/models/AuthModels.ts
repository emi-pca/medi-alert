/** Roles with a mobile experience; the person picks one on the sign-in screen. */
export type AccessRole = 'patient' | 'paramedic';

/** Role of the account as reported by the server; `unsupported` covers roles without a mobile experience. */
export type AccountRole = AccessRole | 'unsupported';

export type DocumentType = 'CC' | 'TI' | 'CE' | 'PPT';

export type SignInCredentials = {
  role: AccessRole;
  documentType: DocumentType;
  documentNumber: string;
  password: string;
};

export type SessionTokens = {
  accessToken: string;
  idToken: string;
  refreshToken: string;
  /** ISO 8601 date and time at which the access token expires. */
  accessTokenExpiresAt: string;
};

export type SignedInAccount = {
  user: { id: string; firstName: string; lastName: string; role: AccountRole };
  tokens: SessionTokens;
};

/** Account accepted for the role the person selected. */
export type AuthenticatedSession = {
  user: { id: string; firstName: string; lastName: string; role: AccessRole };
  tokens: SessionTokens;
};
