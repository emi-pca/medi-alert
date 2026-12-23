// Copyright (c) 2026, MediAlert

import { ConfigService } from '@nestjs/config';
import { Database, RoleType, UserStatus } from '@integrations/database';
import { UsersRepository } from './users.repository';
import { CognitoIdentityConflictError } from '../service/error/user.error';
import { requireIntegrationDatabaseUrl } from '../../../../test/support/integration-environment';

const integrationDatabaseUrl = requireIntegrationDatabaseUrl('MAB30_DATABASE_URL');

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
        email: 'mab30-admin@local.test',
        firstName: 'MAB30',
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
          email: 'mab30-first@local.test',
          firstName: 'MAB30',
          lastName: 'First',
          phone: '+57000005002',
          status: UserStatus.ACTIVE,
          roleId: role.id,
        },
        {
          id: ids.second,
          email: 'mab30-second@local.test',
          firstName: 'MAB30',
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
    await expect(repository.findByCognitoSubject('mab30-unlinked')).resolves.toBeNull();
  });

  it('allows one concurrent owner and rejects the competing owner', async () => {
    const results = await Promise.allSettled([
      repository.linkCognitoSubject({
        userId: ids.first,
        cognitoSubject: 'mab30-concurrent-subject',
        authorizedByUserId: ids.admin,
      }),
      repository.linkCognitoSubject({
        userId: ids.second,
        cognitoSubject: 'mab30-concurrent-subject',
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
      where: { cognitoSubject: 'mab30-concurrent-subject' },
    });
    if (!owner) throw new Error('Expected one concurrent identity owner.');

    await expect(
      repository.linkCognitoSubject({
        userId: owner.id,
        cognitoSubject: 'mab30-concurrent-subject',
        authorizedByUserId: ids.admin,
      }),
    ).resolves.toMatchObject({ id: owner.id, cognitoSubject: 'mab30-concurrent-subject' });
  });

  it('rejects two different subjects racing for the same local user', async () => {
    await database.user.updateMany({
      where: { id: { in: [ids.first, ids.second] } },
      data: { cognitoSubject: null },
    });

    const results = await Promise.allSettled([
      repository.linkCognitoSubject({
        userId: ids.first,
        cognitoSubject: 'mab30-first-subject',
        authorizedByUserId: ids.admin,
      }),
      repository.linkCognitoSubject({
        userId: ids.first,
        cognitoSubject: 'mab30-second-subject',
        authorizedByUserId: ids.admin,
      }),
    ]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);

    const linked = await database.user.findUnique({ where: { id: ids.first } });
    expect(['mab30-first-subject', 'mab30-second-subject']).toContain(linked?.cognitoSubject);
  });
});
