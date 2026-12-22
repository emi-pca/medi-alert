// Copyright (c) 2026, MediAlert

import { RoleType } from '@integrations/database';
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/** Declares the persisted roles allowed to execute a route. */
export const Roles = (...roles: RoleType[]) => SetMetadata(ROLES_KEY, roles);
