// Copyright (c) 2026, MediAlert

import { ConfigService } from '@nestjs/config';
import { Database, RoleType, UserStatus } from '@integrations/database';
import { DocumentAndPasswordCredential } from '../authenticatable';
import { InvalidCredentialsError, RefreshTokenError } from '../error/authenticatable-error';
import { LocalAuthenticatable, hashLocalPassword } from './local-authenticatable';
import { requireIntegrationDatabaseUrl } from '../../../../test/support/integration-environment';

const integrationDatabaseUrl = requireIntegrationDatabaseUrl('INTEGRATION_DATABASE_URL');

const ids = {
  patient: '60000000-0000-4000-8000-000000000001',
  paramedic: '60000000-0000-4000-8000-000000000002',
};

const config = new ConfigService({
  JWT_ACCESS_SECRET: 'local-auth-access-secret-for-tests',
  JWT_ID_SECRET: 'local-auth-id-secret-for-tests',
  JWT_ISSUER: 'medi-alert-test',
  JWT_AUDIENCE: 'medi-alert-test-mobile',
  JWT_ACCESS_TTL_SECONDS: 900,
  JWT_REFRESH_TTL_SECONDS: 3600,
});

describe('Local authentication PostgreSQL integration', () => {
  let database: Database;
  let authentication: LocalAuthenticatable;

  beforeAll(async () => {
    database = new Database(new ConfigService({ DATABASE_URL: integrationDatabaseUrl }));
    await database.$connect();
    authentication = new LocalAuthenticatable(database, config);

    await database.session.deleteMany({ where: { userId: { in: Object.values(ids) } } });
    await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });
    const patientRole = await database.role.upsert({
      where: { type: RoleType.PATIENT },
      update: {},
      create: { type: RoleType.PATIENT },
    });
    const paramedicRole = await database.role.upsert({
      where: { type: RoleType.PARAMEDIC },
      update: {},
      create: { type: RoleType.PARAMEDIC },
    });

    await database.user.create({
      data: {
        id: ids.patient,
        email: 'local-patient@local.test',
        firstName: 'LOCAL_AUTHENTICATION',
        lastName: 'Patient',
        phone: '+57000006001',
        documentType: 'CC',
        documentNumber: '6000000001',
        passwordHash: await hashLocalPassword('PatientPass1!'),
        status: UserStatus.ACTIVE,
        roleId: patientRole.id,
      },
    });
    await database.user.create({
      data: {
        id: ids.paramedic,
        email: 'local-paramedic@local.test',
        firstName: 'LOCAL_AUTHENTICATION',
        lastName: 'Paramedic',
        phone: '+57000006002',
        documentType: 'CC',
        documentNumber: '6000000002',
        passwordHash: await hashLocalPassword('ParamedicPass1!'),
        status: UserStatus.ACTIVE,
        roleId: paramedicRole.id,
      },
    });
  });

  afterAll(async () => {
    await database.session.deleteMany({ where: { userId: { in: Object.values(ids) } } });
    await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });
    await database.$disconnect();
  });

  it('authenticates patient and paramedic accounts from PostgreSQL', async () => {
    const patient = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
    );
    const paramedic = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000002', 'paramedic', 'ParamedicPass1!'),
    );
    expect(patient.accessToken).toEqual(expect.any(String));
    expect(patient.refreshToken).toEqual(expect.any(String));
    expect(paramedic.accessToken).toEqual(expect.any(String));
    expect(paramedic.refreshToken).toEqual(expect.any(String));
  });

  it('rejects invalid credentials, role mismatch, and inactive accounts', async () => {
    await expect(
      authentication.signIn(
        new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'wrong'),
      ),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
    await expect(
      authentication.signIn(
        new DocumentAndPasswordCredential('CC', '6000000001', 'paramedic', 'PatientPass1!'),
      ),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);

    await database.user.update({
      where: { id: ids.patient },
      data: { status: UserStatus.INACTIVE },
    });
    await expect(
      authentication.signIn(
        new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
      ),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
    await database.user.update({ where: { id: ids.patient }, data: { status: UserStatus.ACTIVE } });
  });

  it('rejects login and refresh for a logically deleted account', async () => {
    const tokens = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
    );
    await database.user.update({ where: { id: ids.patient }, data: { deletedAt: new Date() } });

    await expect(
      authentication.signIn(
        new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
      ),
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
    await expect(
      authentication.refreshToken({ username: '', refreshToken: tokens.refreshToken }),
    ).rejects.toBeInstanceOf(RefreshTokenError);

    await database.user.update({ where: { id: ids.patient }, data: { deletedAt: null } });
  });

  it('validates access JWTs and rejects id tokens or tampered tokens', async () => {
    const tokens = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
    );
    const payload = await authentication.decode(tokens.accessToken);
    expect(payload.sub).toBe(ids.patient);
    expect(payload.provider).toBe('local');
    expect(typeof payload.sessionId).toBe('string');
    await expect(authentication.decode(tokens.idToken)).rejects.toBeDefined();
    await expect(authentication.decode(`${tokens.accessToken}tampered`)).rejects.toBeDefined();
  });

  it('rotates refresh tokens atomically and revokes on reuse', async () => {
    const tokens = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
    );
    const results = await Promise.allSettled([
      authentication.refreshToken({ username: '', refreshToken: tokens.refreshToken }),
      authentication.refreshToken({ username: '', refreshToken: tokens.refreshToken }),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
    expect(results.find((result) => result.status === 'rejected')?.status === 'rejected').toBe(
      true,
    );

    await expect(
      authentication.refreshToken({ username: '', refreshToken: tokens.refreshToken }),
    ).rejects.toBeInstanceOf(RefreshTokenError);
  });

  it('rejects an expired persisted session', async () => {
    const tokens = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000002', 'paramedic', 'ParamedicPass1!'),
    );
    const sessionId = (await authentication.decode(tokens.accessToken)).sessionId;
    if (!sessionId) throw new Error('Expected a session id.');
    await database.session.update({
      where: { id: sessionId },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    await expect(
      authentication.refreshToken({ username: '', refreshToken: tokens.refreshToken }),
    ).rejects.toBeInstanceOf(RefreshTokenError);
  });

  it('revokes a refresh token idempotently and rejects renewal afterward', async () => {
    const tokens = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
    );

    await authentication.revoke(tokens.refreshToken);
    await authentication.revoke(tokens.refreshToken);

    await expect(
      authentication.refreshToken({ username: '', refreshToken: tokens.refreshToken }),
    ).rejects.toBeInstanceOf(RefreshTokenError);
  });

  it('does not revoke a different session when access and refresh tokens mismatch', async () => {
    const first = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
    );
    const second = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '6000000001', 'patient', 'PatientPass1!'),
    );
    const firstPayload = await authentication.decode(first.accessToken, 'access');
    const secondPayload = await authentication.decode(second.accessToken, 'access');

    expect(firstPayload.sessionId).not.toBe(secondPayload.sessionId);
    await expect(
      authentication.revokeBySessionId(firstPayload.sessionId!, second.refreshToken),
    ).resolves.toBe(false);
    const firstRefresh = await authentication.refreshToken({
      username: '',
      refreshToken: first.refreshToken,
    });
    const secondRefresh = await authentication.refreshToken({
      username: '',
      refreshToken: second.refreshToken,
    });
    expect(firstRefresh.accessToken).toEqual(expect.any(String));
    expect(secondRefresh.accessToken).toEqual(expect.any(String));
  });
});
