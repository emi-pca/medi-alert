// Copyright (c) 2026, MediAlert

import { ConfigService } from '@nestjs/config';
import { Database, RoleType, UserStatus } from '@integrations/database';
import { UsersRepository } from './users.repository';
import { CognitoIdentityConflictError } from '../service/error/user.error';
import { requireIntegrationDatabaseUrl } from '../../../../test/support/integration-environment';

const integrationDatabaseUrl = requireIntegrationDatabaseUrl('INTEGRATION_DATABASE_URL');

const ids = {
  admin: '50000000-0000-4000-8000-000000000001',
  first: '50000000-0000-4000-8000-000000000002',
  second: '50000000-0000-4000-8000-000000000003',
};

describe('UsersRepository Cognito identity integration', () => {
  let database: Database;
  let repository: UsersRepository;

  beforeAll(async () => {
    database = new Database(new ConfigService({ DATABASE_URL: integrationDatabaseUrl }));
    await database.$connect();
    repository = new UsersRepository(database);

    await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });
    const role = await database.role.upsert({
      where: { type: RoleType.ADMIN },
      update: {},
      create: { type: RoleType.ADMIN },
    });

    await database.user.create({
      data: {
        id: ids.admin,
        email: 'identity-admin@local.test',
        firstName: 'IDENTITY_LINKING',
        lastName: 'Admin',
        phone: '+57000005001',
        status: UserStatus.ACTIVE,
        roleId: role.id,
      },
    });
    await database.user.createMany({
      data: [
        {
          id: ids.first,
          email: 'identity-first@local.test',
          firstName: 'IDENTITY_LINKING',
          lastName: 'First',
          phone: '+57000005002',
          status: UserStatus.ACTIVE,
          roleId: role.id,
        },
        {
          id: ids.second,
          email: 'identity-second@local.test',
          firstName: 'IDENTITY_LINKING',
          lastName: 'Second',
          phone: '+57000005003',
          status: UserStatus.ACTIVE,
          roleId: role.id,
        },
      ],
    });
  });

  afterAll(async () => {
    await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });
    await database.$disconnect();
  });

  it('preserves an existing user until explicit reconciliation', async () => {
    const existing = await database.user.findUnique({ where: { id: ids.first } });

    expect(existing?.cognitoSubject).toBeNull();
    await expect(repository.findByCognitoSubject('identity-unlinked')).resolves.toBeNull();
  });

  it('allows one concurrent owner and rejects the competing owner', async () => {
    const results = await Promise.allSettled([
      repository.linkCognitoSubject({
        userId: ids.first,
        cognitoSubject: 'identity-concurrent-subject',
        authorizedByUserId: ids.admin,
      }),
      repository.linkCognitoSubject({
        userId: ids.second,
        cognitoSubject: 'identity-concurrent-subject',
        authorizedByUserId: ids.admin,
      }),
    ]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);

    const rejection = results.find((result) => result.status === 'rejected');
    expect(rejection?.status === 'rejected' && rejection.reason).toBeInstanceOf(
      CognitoIdentityConflictError,
    );
  });

  it('keeps repeated linking idempotent', async () => {
    const owner = await database.user.findFirst({
      where: { cognitoSubject: 'identity-concurrent-subject' },
    });
    if (!owner) throw new Error('Expected one concurrent identity owner.');

    await expect(
      repository.linkCognitoSubject({
        userId: owner.id,
        cognitoSubject: 'identity-concurrent-subject',
        authorizedByUserId: ids.admin,
      }),
    ).resolves.toMatchObject({ id: owner.id, cognitoSubject: 'identity-concurrent-subject' });
  });

  it('rejects two different subjects racing for the same local user', async () => {
    await database.user.updateMany({
      where: { id: { in: [ids.first, ids.second] } },
      data: { cognitoSubject: null },
    });

    const results = await Promise.allSettled([
      repository.linkCognitoSubject({
        userId: ids.first,
        cognitoSubject: 'identity-first-subject',
        authorizedByUserId: ids.admin,
      }),
      repository.linkCognitoSubject({
        userId: ids.first,
        cognitoSubject: 'identity-second-subject',
        authorizedByUserId: ids.admin,
      }),
    ]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);

    const linked = await database.user.findUnique({ where: { id: ids.first } });
    expect(['identity-first-subject', 'identity-second-subject']).toContain(linked?.cognitoSubject);
  });
});
