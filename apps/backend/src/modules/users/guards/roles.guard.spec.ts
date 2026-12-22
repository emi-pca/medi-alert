// Copyright (c) 2026, MediAlert

import { RoleType } from '@integrations/database';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { RolesGuard } from './roles.guard';

function createContext(role?: RoleType): ExecutionContext {
  const request = { user: role ? { role: { type: role } } : undefined } as unknown as Request;
  return {
    getHandler: () => jest.fn(),
    getClass: () => class TestController {},
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  function createGuard(requiredRoles: RoleType[]) {
    const reflector = new Reflector();
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(requiredRoles);
    return new RolesGuard(reflector);
  }

  it('allows an active principal with a permitted persisted role', () => {
    expect(createGuard([RoleType.PATIENT]).canActivate(createContext(RoleType.PATIENT))).toBe(true);
  });

  it('rejects a principal with the wrong role with 403', () => {
    expect(() =>
      createGuard([RoleType.PATIENT]).canActivate(createContext(RoleType.PARAMEDIC)),
    ).toThrow(ForbiddenException);
  });

  it('fails closed when AuthenticatorGuard did not attach a principal', () => {
    expect(() => createGuard([RoleType.ADMIN]).canActivate(createContext())).toThrow(
      ForbiddenException,
    );
  });

  it('allows unannotated routes for composition with AuthenticatorGuard', () => {
    expect(createGuard([]).canActivate(createContext(RoleType.PATIENT))).toBe(true);
  });
});
