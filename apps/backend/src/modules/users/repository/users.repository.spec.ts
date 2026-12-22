// Copyright (c) 2026, MediAlert

import { RoleType, UserStatus, type User } from '@integrations/database';
import { UsersRepository } from './users.repository';
import {
  CognitoIdentityConflictError,
  CognitoIdentityLinkNotAuthorizedError,
} from '../service/error/user.error';

type Row = Record<string, unknown>;

function createDatabase(rows: { users: Row[] }) {
  const findUnique = jest.fn(({ where }: { where: Row }) =>
    Promise.resolve(
      rows.users.find((row) => Object.entries(where).every(([key, value]) => row[key] === value)) ??
        null,
    ),
  );
  const update = jest.fn(({ where, data }: { where: Row; data: Row }) => {
    const row = rows.users.find((candidate) =>
      Object.entries(where).every(([key, value]) => candidate[key] === value),
    );
    if (!row) throw new Error('User was not found.');
    Object.assign(row, data);
    return Promise.resolve(row);
  });
  const updateMany = jest.fn(({ where, data }: { where: Row; data: Row }) => {
    const row = rows.users.find((candidate) =>
      Object.entries(where).every(([key, value]) => candidate[key] === value),
    );
    if (!row) return Promise.resolve({ count: 0 });
    Object.assign(row, data);
    return Promise.resolve({ count: 1 });
  });
  const transaction = jest.fn((callback: (tx: Row) => Promise<unknown>) =>
    Promise.resolve(callback({ user: { findUnique, update, updateMany } })),
  );

  return {
    user: { findUnique, update, updateMany },
    $transaction: transaction,
  };
}

function user(id: string, overrides: Row = {}): Row {
  return {
    id,
    email: `${id}@example.com`,
    cognitoSubject: null,
    deletedAt: null,
    status: UserStatus.ACTIVE,
    role: { type: RoleType.PATIENT },
    ...overrides,
  };
}

describe('UsersRepository Cognito identity linking', () => {
  it('links a verified provider subject without using email and is idempotent', async () => {
    const rows = {
      users: [user('target', { status: UserStatus.PENDING_PROVIDER_REGISTRATION })],
    };
    const database = createDatabase(rows);
    const repository = new UsersRepository(database as never);

    await expect(
      repository.linkVerifiedCognitoSubject({
        userId: 'target',
        cognitoSubject: 'verified-subject',
        registrationEmail: 'target@example.com',
      }),
    ).resolves.toMatchObject({ id: 'target', cognitoSubject: 'verified-subject' });

    await expect(
      repository.linkVerifiedCognitoSubject({
        userId: 'target',
        cognitoSubject: 'verified-subject',
        registrationEmail: 'target@example.com',
      }),
    ).resolves.toMatchObject({ id: 'target', cognitoSubject: 'verified-subject' });
  });

  it('rejects replacing a previously linked provider subject', async () => {
    const repository = new UsersRepository(
      createDatabase({ users: [user('target', { cognitoSubject: 'old-subject' })] }) as never,
    );

    await expect(
      repository.linkVerifiedCognitoSubject({
        userId: 'target',
        cognitoSubject: 'new-subject',
        registrationEmail: 'target@example.com',
      }),
    ).rejects.toBeInstanceOf(CognitoIdentityConflictError);
  });

  it('allows only the provisioning transitions owned by MAB-42', async () => {
    const rows = { users: [user('target', { status: UserStatus.PENDING_PROVIDER_REGISTRATION })] };
    const database = createDatabase(rows);
    const repository = new UsersRepository(database as never);

    await expect(
      repository.transitionProvisioningStatus(
        'target',
        UserStatus.PENDING_PROVIDER_REGISTRATION,
        UserStatus.PENDING_CONFIRMATION,
      ),
    ).resolves.toBe(true);
    await expect(
      repository.transitionProvisioningStatus(
        'target',
        UserStatus.PENDING_PROVIDER_REGISTRATION,
        UserStatus.PENDING_CONFIRMATION,
      ),
    ).resolves.toBe(false);
    await expect(
      repository.transitionProvisioningStatus(
        'target',
        UserStatus.ACTIVE,
        UserStatus.PENDING_PROVIDER_REGISTRATION,
      ),
    ).rejects.toThrow('Invalid provisioning status transition.');
  });

  it('links an identity only when an active local admin authorizes it', async () => {
    const rows = { users: [user('admin', { role: { type: RoleType.ADMIN } }), user('target')] };
    const repository = new UsersRepository(createDatabase(rows) as never);

    const linked = await repository.linkCognitoSubject({
      userId: 'target',
      cognitoSubject: 'subject-1',
      authorizedByUserId: 'admin',
    });

    expect(linked.cognitoSubject).toBe('subject-1');
    expect(rows.users[1].cognitoSubject).toBe('subject-1');
  });

  it('is idempotent for the same existing link', async () => {
    const target = user('target', { cognitoSubject: 'subject-1' });
    const rows = { users: [user('admin', { role: { type: RoleType.ADMIN } }), target] };
    const database = createDatabase(rows);
    const repository = new UsersRepository(database as never);

    await expect(
      repository.linkCognitoSubject({
        userId: 'target',
        cognitoSubject: 'subject-1',
        authorizedByUserId: 'admin',
      }),
    ).resolves.toBe(target as unknown as User);

    expect(database.user.update).not.toHaveBeenCalled();
  });

  it('rejects unauthorized, replacement, and duplicate links', async () => {
    const rows = {
      users: [
        user('not-admin'),
        user('target', { cognitoSubject: 'old-subject' }),
        user('other', { cognitoSubject: 'taken-subject' }),
      ],
    };
    const repository = new UsersRepository(createDatabase(rows) as never);

    await expect(
      repository.linkCognitoSubject({
        userId: 'target',
        cognitoSubject: 'new-subject',
        authorizedByUserId: 'not-admin',
      }),
    ).rejects.toBeInstanceOf(CognitoIdentityLinkNotAuthorizedError);

    rows.users[0].role = { type: RoleType.ADMIN };
    await expect(
      repository.linkCognitoSubject({
        userId: 'target',
        cognitoSubject: 'new-subject',
        authorizedByUserId: 'not-admin',
      }),
    ).rejects.toBeInstanceOf(CognitoIdentityConflictError);

    rows.users[1].cognitoSubject = null;
    await expect(
      repository.linkCognitoSubject({
        userId: 'target',
        cognitoSubject: 'taken-subject',
        authorizedByUserId: 'not-admin',
      }),
    ).rejects.toBeInstanceOf(CognitoIdentityConflictError);
  });
});
