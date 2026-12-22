// Copyright (c) 2026, MediAlert

import { RoleType } from '@integrations/database';
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ROLES_KEY } from '../decorators';
import type { AuthenticatedUser } from '../types/authenticated-user';

type AuthenticatedRequest = Request & { user?: AuthenticatedUser };

/** Enforces route roles after AuthenticatorGuard has established the principal. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<RoleType[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles?.length) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const role = request.user?.role?.type;
    if (!role || !requiredRoles.includes(role)) {
      throw new ForbiddenException('You do not have permission to access this resource.');
    }

    return true;
  }
}
