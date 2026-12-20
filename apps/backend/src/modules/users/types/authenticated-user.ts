// Copyright (c) 2026, MediAlert

import type { RoleType, User } from '@integrations/database';

/** Local principal attached by AuthenticatorGuard after Cognito validation. */
export type AuthenticatedUser = User & {
  role: { type: RoleType };
};
