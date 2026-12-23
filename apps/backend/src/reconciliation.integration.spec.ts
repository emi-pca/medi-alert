// Copyright (c) 2026, MediAlert

import { ConfigService } from '@nestjs/config';
import { Database, RoleType, UserStatus } from '@integrations/database';
import { UsersRepository } from '@modules/users';
import { CognitoIdentityConflictError } from '@modules/users/service/error/user.error';
import { validateDisposableDatabaseTarget } from './integrations/database/reset-guard';
import { requireIntegrationDatabaseUrl } from '../test/support/integration-environment';

const integrationDatabaseUrl = requireIntegrationDatabaseUrl('INTEGRATION_DATABASE_URL');

const ids = {
  first: '42000000-0000-4000-8000-000000000001',
  second: '42000000-0000-4000-8000-000000000002',
  linkFirst: '42000000-0000-4000-8000-000000000003',
  linkSecond: '42000000-0000-4000-8000-000000000004',
  inactive: '42000000-0000-4000-8000-000000000005',
  deleted: '42000000-0000-4000-8000-000000000006',
};

describe('reconciliation PostgreSQL integration', () => {
  let database: Database;
  let repository: UsersRepository;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    validateDisposableDatabaseTarget({
      environment: process.env.NODE_ENV,
      databaseUrl: integrationDatabaseUrl,
      confirmation: process.env.INTEGRATION_DATABASE_CONFIRMATION,
      confirmationName: 'INTEGRATION_DATABASE_CONFIRMATION',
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
          email: 'reconciliation-first@local.test',
          firstName: 'Reconciliation',
          lastName: 'First',
          phone: '+57000004201',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.second,
          email: 'reconciliation-second@local.test',
          firstName: 'Reconciliation',
          lastName: 'Second',
          phone: '+57000004202',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.linkFirst,
          email: 'reconciliation-linkfirst@local.test',
          firstName: 'Reconciliation',
          lastName: 'LinkFirst',
          phone: '+57000004203',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.linkSecond,
          email: 'reconciliation-linksecond@local.test',
          firstName: 'Reconciliation',
          lastName: 'LinkSecond',
          phone: '+57000004204',
          status: UserStatus.PENDING_PROVIDER_REGISTRATION,
          providerRegistrationStartedAt: new Date(),
          roleId: patientRole.id,
        },
        {
          id: ids.inactive,
          email: 'reconciliation-inactive@local.test',
          firstName: 'Reconciliation',
          lastName: 'Inactive',
          phone: '+57000004205',
          status: UserStatus.INACTIVE,
          roleId: patientRole.id,
        },
        {
          id: ids.deleted,
          email: 'reconciliation-deleted@local.test',
          firstName: 'Reconciliation',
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
      data: { cognitoSubject: 'reconciliation-first-subject' },
    });
    const results = await Promise.all([
      repository.transitionProvisioningStatus(
        ids.first,
        UserStatus.PENDING_PROVIDER_REGISTRATION,
        UserStatus.PENDING_CONFIRMATION,
        RoleType.PATIENT,
        'reconciliation-first-subject',
      ),
      repository.transitionProvisioningStatus(
        ids.first,
        UserStatus.PENDING_PROVIDER_REGISTRATION,
        UserStatus.PENDING_CONFIRMATION,
        RoleType.PATIENT,
        'reconciliation-first-subject',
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
        cognitoSubject: 'reconciliation-concurrent-subject',
        registrationEmail: 'reconciliation-linkfirst@local.test',
      }),
      repository.linkVerifiedCognitoSubject({
        userId: ids.linkSecond,
        cognitoSubject: 'reconciliation-concurrent-subject',
        registrationEmail: 'reconciliation-linksecond@local.test',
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
      where: { cognitoSubject: 'reconciliation-concurrent-subject' },
    });
    if (!owner) throw new Error('Expected one concurrent identity owner.');

    await expect(
      repository.linkVerifiedCognitoSubject({
        userId: owner.id,
        cognitoSubject: 'reconciliation-concurrent-subject',
        registrationEmail: owner.email,
      }),
    ).resolves.toMatchObject({ id: owner.id, cognitoSubject: 'reconciliation-concurrent-subject' });
  });

  it('allows one concurrent confirmation transition and activates only once', async () => {
    await database.user.update({
      where: { id: ids.second },
      data: { cognitoSubject: 'reconciliation-second-subject' },
    });
    await repository.transitionProvisioningStatus(
      ids.second,
      UserStatus.PENDING_PROVIDER_REGISTRATION,
      UserStatus.PENDING_CONFIRMATION,
      RoleType.PATIENT,
      'reconciliation-second-subject',
    );

    const results = await Promise.all([
      repository.transitionProvisioningStatus(
        ids.second,
        UserStatus.PENDING_CONFIRMATION,
        UserStatus.ACTIVE,
        RoleType.PATIENT,
        'reconciliation-second-subject',
      ),
      repository.transitionProvisioningStatus(
        ids.second,
        UserStatus.PENDING_CONFIRMATION,
        UserStatus.ACTIVE,
        RoleType.PATIENT,
        'reconciliation-second-subject',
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
