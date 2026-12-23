// Copyright (c) 2026, MediAlert

import type { Server } from 'node:http';
import { createRequire } from 'node:module';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { Database, RoleType, UserStatus } from '@integrations/database';
import { DocumentAndPasswordCredential } from '@integrations/auth';
import {
  LocalAuthenticatable,
  hashLocalPassword,
} from '@integrations/auth/local/local-authenticatable';
import { configureApplication } from './main-configuration';
import { validateDisposableDatabaseTarget } from './integrations/database/reset-guard';
import { requireIntegrationDatabaseUrl } from '../test/support/integration-environment';

const loadModule = createRequire(__filename);

const integrationDatabaseUrl = requireIntegrationDatabaseUrl('INTEGRATION_DATABASE_URL');

const ids = {
  patient: '70000000-0000-4000-8000-000000000001',
  paramedic: '70000000-0000-4000-8000-000000000002',
  admin: '70000000-0000-4000-8000-000000000003',
};

const passwords = {
  patient: 'PatientPass1!',
  paramedic: 'ParamedicPass1!',
  admin: 'AdminPass1!',
};

const jwtConfig = {
  JWT_ACCESS_SECRET: 'authorization-access-secret-for-tests',
  JWT_ID_SECRET: 'authorization-id-secret-for-tests',
  JWT_ISSUER: 'medi-alert-authorization-test',
  JWT_AUDIENCE: 'medi-alert-authorization-mobile',
  JWT_ACCESS_TTL_SECONDS: 900,
  JWT_REFRESH_TTL_SECONDS: 3600,
};

type SignInResponseBody = { token: { accessToken: string } };
type UserResponseBody = { roleType: RoleType };

describe('authorization HTTP integration', () => {
  let app: INestApplication;
  let server: Server;
  let database: Database;
  let authentication: LocalAuthenticatable;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.PORT = '32140';
    process.env.DATABASE_URL = integrationDatabaseUrl;
    process.env.AUTH_PROVIDER = 'local';
    Object.entries(jwtConfig).forEach(([key, value]) => {
      process.env[key] = String(value);
    });

    validateDisposableDatabaseTarget({
      environment: process.env.NODE_ENV,
      databaseUrl: integrationDatabaseUrl,
      confirmation: process.env.INTEGRATION_DATABASE_CONFIRMATION,
      confirmationName: 'INTEGRATION_DATABASE_CONFIRMATION',
    });

    const { AppModule } = loadModule(
      './modules/app/app.module',
    ) as typeof import('./modules/app/app.module');
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = module.createNestApplication();
    configureApplication(app);
    await app.init();
    server = app.getHttpServer() as Server;

    database = new Database(new ConfigService({ DATABASE_URL: integrationDatabaseUrl }));
    await database.$connect();
    authentication = new LocalAuthenticatable(database, new ConfigService(jwtConfig));

    await database.session.deleteMany({ where: { userId: { in: Object.values(ids) } } });
    await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });

    const roles = await Promise.all(
      Object.values(RoleType).map((type) =>
        database.role.upsert({ where: { type }, update: {}, create: { type } }),
      ),
    );
    const roleId = new Map(roles.map((role) => [role.type, role.id]));

    await database.user.createMany({
      data: [
        {
          id: ids.patient,
          email: 'authorization-patient@local.test',
          firstName: 'INTEGRATION',
          lastName: 'Patient',
          phone: '+57000007001',
          documentType: 'CC',
          documentNumber: '7000000001',
          passwordHash: await hashLocalPassword(passwords.patient),
          status: UserStatus.ACTIVE,
          roleId: roleId.get(RoleType.PATIENT)!,
        },
        {
          id: ids.paramedic,
          email: 'authorization-paramedic@local.test',
          firstName: 'INTEGRATION',
          lastName: 'Paramedic',
          phone: '+57000007002',
          documentType: 'CC',
          documentNumber: '7000000002',
          passwordHash: await hashLocalPassword(passwords.paramedic),
          status: UserStatus.ACTIVE,
          roleId: roleId.get(RoleType.PARAMEDIC)!,
        },
        {
          id: ids.admin,
          email: 'authorization-admin@local.test',
          firstName: 'INTEGRATION',
          lastName: 'Admin',
          phone: '+57000007003',
          documentType: 'CC',
          documentNumber: '7000000003',
          passwordHash: await hashLocalPassword(passwords.admin),
          status: UserStatus.ACTIVE,
          roleId: roleId.get(RoleType.ADMIN)!,
        },
      ],
    });
  });

  afterAll(async () => {
    if (database) {
      await database.session.deleteMany({ where: { userId: { in: Object.values(ids) } } });
      await database.user.deleteMany({ where: { id: { in: Object.values(ids) } } });
      await database.$disconnect();
    }
    if (app) await app.close();
  });

  async function signIn(documentNumber: string, role: 'patient' | 'paramedic') {
    const response = await request(server)
      .post('/api/v1/auth/sign-in')
      .send({ documentType: 'CC', documentNumber, role, password: passwords[role] })
      .expect(201);

    return (response.body as unknown as SignInResponseBody).token.accessToken;
  }

  it('allows patient and paramedic to access only their own profile', async () => {
    const patientAccessToken = await signIn('7000000001', 'patient');
    const paramedicAccessToken = await signIn('7000000002', 'paramedic');

    await request(server)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${patientAccessToken}`)
      .expect(200)
      .expect((response) =>
        expect((response.body as unknown as UserResponseBody).roleType).toBe(RoleType.PATIENT),
      );
    await request(server)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${paramedicAccessToken}`)
      .expect(200)
      .expect((response) =>
        expect((response.body as unknown as UserResponseBody).roleType).toBe(RoleType.PARAMEDIC),
      );
    await request(server)
      .get('/api/v1/kpis/kpis')
      .set('Authorization', `Bearer ${patientAccessToken}`)
      .expect(403);
    await request(server)
      .get('/api/v1/kpis/kpis')
      .set('Authorization', `Bearer ${paramedicAccessToken}`)
      .expect(403);
  });

  it('allows an administrator to use an admin-only route', async () => {
    const tokens = await authentication.signIn(
      new DocumentAndPasswordCredential('CC', '7000000003', 'admin', passwords.admin),
    );

    await request(server)
      .patch('/api/v1/users/status')
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .send({ status: UserStatus.INACTIVE })
      .expect(200);
    await database.user.update({ where: { id: ids.admin }, data: { status: UserStatus.ACTIVE } });
  });

  it('rejects privileged fields on PUT /users/me before the controller executes', async () => {
    const patientAccessToken = await signIn('7000000001', 'patient');

    await request(server)
      .put('/api/v1/users/me')
      .set('Authorization', `Bearer ${patientAccessToken}`)
      .send({
        firstName: 'Changed',
        lastName: 'Patient',
        phone: '+57000007011',
        id: ids.admin,
        roleId: 'admin-role',
        status: UserStatus.ACTIVE,
        cognitoSubject: 'attacker-subject',
        passwordHash: 'plaintext-not-accepted',
      })
      .expect(400);
  });

  it('rejects inactive and logically deleted accounts with 401', async () => {
    const inactiveToken = await signIn('7000000001', 'patient');
    await database.user.update({
      where: { id: ids.patient },
      data: { status: UserStatus.INACTIVE },
    });
    await request(server)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${inactiveToken}`)
      .expect(401);

    await database.user.update({
      where: { id: ids.patient },
      data: { status: UserStatus.ACTIVE, deletedAt: new Date() },
    });
    const deletedToken = await signIn('7000000002', 'paramedic');
    await database.user.update({ where: { id: ids.paramedic }, data: { deletedAt: new Date() } });
    await request(server)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${deletedToken}`)
      .expect(401);
  });
});
