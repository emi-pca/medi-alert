// Copyright (c) 2026, MediAlert

import { RoleType, UserStatus, type User } from '@integrations/database';
import type { Request } from 'express';
import { UserController } from './user.controller';
import { UpdateUserParametersDto } from '../dtos/parameters';

function createUser(): User {
  return {
    id: 'user-a',
    address: null,
    cognitoSubject: 'subject-a',
    companyId: null,
    createdAt: new Date(),
    deletedAt: null,
    email: 'user-a@example.com',
    firstName: 'User',
    lastName: 'A',
    passwordHash: null,
    passwordUpdatedAt: null,
    phone: '+57000000000',
    profilePictureUrl: null,
    role: { type: RoleType.PATIENT },
    roleId: 'role-patient',
    status: UserStatus.ACTIVE,
    updatedAt: new Date(),
    patient: null,
    paramedic: null,
    driver: null,
    sessions: [],
  } as unknown as User;
}

describe('UserController ownership', () => {
  it('updates only the authenticated user, ignoring a client-supplied target id', async () => {
    const userService = {
      update: jest.fn().mockResolvedValue(createUser()),
    };
    const controller = new UserController(userService as never);
    const body = {
      firstName: 'Updated',
      lastName: 'User',
      phone: '+57000000001',
      id: 'user-b',
    } as unknown as UpdateUserParametersDto;

    await controller.update({ user: createUser() } as Request & { user: User }, body);

    expect(userService.update).toHaveBeenCalledWith('user-a', body);
    expect(userService.update).not.toHaveBeenCalledWith('user-b', body);
  });
});
