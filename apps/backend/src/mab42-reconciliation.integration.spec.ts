// Copyright (c) 2026, MediAlert

import { ConfigService } from '@nestjs/config';
import { Database, RoleType, UserStatus } from '@integrations/database';
import { UsersRepository } from '@modules/users';
import { CognitoIdentityConflictError } from '@modules/users/service/error/user.error';
import { validateDisposableDatabaseTarget } from './integrations/database/reset-guard';
import { requireIntegrationDatabaseUrl } from '../test/support/integration-environment';

const integrationDatabaseUrl = requireIntegrationDatabaseUrl('MAB42_DATABASE_URL');

const ids = {
  first: '42000000-0000-4000-8000-000000000001',
  second: '42000000-0000-4000-8000-000000000002',
  linkFirst: '42000000-0000-4000-8000-000000000003',
  linkSecond: '42000000-0000-4000-8000-000000000004',
  inactive: '42000000-0000-4000-8000-000000000005',
  deleted: '42000000-0000-4000-8000-000000000006',
};

describe('MAB-42 PostgreSQL reconciliation integration', () => {
  let database: Database;
  let repository: UsersRepository;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    validateDisposableDatabaseTarget({
      environment: process.env.NODE_ENV,
      databaseUrl: integrationDatabaseUrl,
      confirmation: process.env.MAB42_DATABASE_CONFIRMATION,
      confirmationName: 'MAB42_DATABASE_CONFIRMATION',
    });

    database = new Database(new ConfigService({ DATABASE_URL: integrationDatabaseUrl }));
    await database.$connect();
    repository = new UsersRepository(database);

    await database.session.deleteMany({ where: { userId: { in: Object.values(ids) } } });
    await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });

    const patientRole = await database.role.upsert({
      where: { type: RoleType.PATIENT },
      update: {},
      create: { type: RoleType.PATIENT },
    });
    await database.user.createMany({
      data: [
        {
          id: ids.first,
          email: 'mab42-first@local.test',
          firstName: 'MAB42',
          lastName: 'First',
          phone: '+57000004201',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.second,
          email: 'mab42-second@local.test',
          firstName: 'MAB42',
          lastName: 'Second',
          phone: '+57000004202',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.linkFirst,
          email: 'mab42-linkfirst@local.test',
          firstName: 'MAB42',
          lastName: 'LinkFirst',
          phone: '+57000004203',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.linkSecond,
          email: 'mab42-linksecond@local.test',
          firstName: 'MAB42',
          lastName: 'LinkSecond',
          phone: '+57000004204',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.inactive,
          email: 'mab42-inactive@local.test',
          firstName: 'MAB42',
          lastName: 'Inactive',
          phone: '+57000004205',
          status: UserStatus.INACTIVE,
          roleId: patientRole.id,
        },
        {
          id: ids.deleted,
          email: 'mab42-deleted@local.test',
          firstName: 'MAB42',
          lastName: 'Deleted',
          phone: '+57000004206',
          status: UserStatus.PENDING_CONFIRMATION,
          deletedAt: new Date(),
          roleId: patientRole.id,
        },
      ],
    });
  });

  afterAll(async () => {
    await database.session.deleteMany({ where: { userId: { in: Object.values(ids) } } });
    await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });
    await database.$disconnect();
  });

  it('allows one concurrent provisioning transition and preserves the final state', async () => {
    await database.user.update({
      where: { id: ids.first },
      data: { cognitoSubject: 'mab42-first-subject' },
    });
    const results = await Promise.all([
      repository.transitionProvisioningStatus(
        ids.first,
        UserStatus.PENDING_PROVIDER_REGISTRATION,
        UserStatus.PENDING_CONFIRMATION,
        RoleType.PATIENT,
        'mab42-first-subject',
      ),
      repository.transitionProvisioningStatus(
        ids.first,
        UserStatus.PENDING_PROVIDER_REGISTRATION,
        UserStatus.PENDING_CONFIRMATION,
        RoleType.PATIENT,
        'mab42-first-subject',
      ),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
    await expect(database.user.findUnique({ where: { id: ids.first } })).resolves.toMatchObject({
      status: UserStatus.PENDING_CONFIRMATION,
    });
  });

  it('allows only one owner for a concurrent verified subject link', async () => {
    const results = await Promise.allSettled([
      repository.linkVerifiedCognitoSubject({
        userId: ids.linkFirst,
        cognitoSubject: 'mab42-concurrent-subject',
        registrationEmail: 'mab42-linkfirst@local.test',
      }),
      repository.linkVerifiedCognitoSubject({
        userId: ids.linkSecond,
        cognitoSubject: 'mab42-concurrent-subject',
        registrationEmail: 'mab42-linksecond@local.test',
      }),
    ]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejection = results.find((result) => result.status === 'rejected');
    expect(rejection?.status === 'rejected' && rejection.reason).toBeInstanceOf(
      CognitoIdentityConflictError,
    );
  });

  it('keeps repeated subject linking idempotent', async () => {
    const owner = await database.user.findFirst({
      where: { cognitoSubject: 'mab42-concurrent-subject' },
    });
    if (!owner) throw new Error('Expected one concurrent identity owner.');

    await expect(
      repository.linkVerifiedCognitoSubject({
        userId: owner.id,
        cognitoSubject: 'mab42-concurrent-subject',
        registrationEmail: owner.email,
      }),
    ).resolves.toMatchObject({ id: owner.id, cognitoSubject: 'mab42-concurrent-subject' });
  });

  it('allows one concurrent confirmation transition and activates only once', async () => {
    await database.user.update({
      where: { id: ids.second },
      data: { cognitoSubject: 'mab42-second-subject' },
    });
    await repository.transitionProvisioningStatus(
      ids.second,
      UserStatus.PENDING_PROVIDER_REGISTRATION,
      UserStatus.PENDING_CONFIRMATION,
      RoleType.PATIENT,
      'mab42-second-subject',
    );

    const results = await Promise.all([
      repository.transitionProvisioningStatus(
        ids.second,
        UserStatus.PENDING_CONFIRMATION,
        UserStatus.ACTIVE,
        RoleType.PATIENT,
        'mab42-second-subject',
      ),
      repository.transitionProvisioningStatus(
        ids.second,
        UserStatus.PENDING_CONFIRMATION,
        UserStatus.ACTIVE,
        RoleType.PATIENT,
        'mab42-second-subject',
      ),
    ]);

    expect(results.filter(Boolean)).toHaveLength(1);
    await expect(database.user.findUnique({ where: { id: ids.second } })).resolves.toMatchObject({
      status: UserStatus.ACTIVE,
    });
  });

  it('does not reactivate inactive or deleted users', async () => {
    await expect(
      repository.transitionProvisioningStatus(
        ids.inactive,
        UserStatus.PENDING_CONFIRMATION,
        UserStatus.ACTIVE,
        RoleType.PATIENT,
        'inactive-subject',
      ),
    ).resolves.toBe(false);
    await expect(
      repository.transitionProvisioningStatus(
        ids.deleted,
        UserStatus.PENDING_CONFIRMATION,
        UserStatus.ACTIVE,
        RoleType.PATIENT,
        'deleted-subject',
      ),
    ).resolves.toBe(false);
  });
});
