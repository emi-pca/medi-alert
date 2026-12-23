// Copyright (c) 2026, MediAlert

import { Test } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import request from 'supertest';
import { createNestHttpHarness, type NestHttpHarness } from '../support/nest-http-harness';
import { AppExceptionFilter } from '../../src/modules/app/filter/exception.filter';
import { ExceptionResponseMapper } from '../../src/modules/app/filter/exception-response.mapper';
// eslint-disable-next-line max-len
import { AuthenticationController } from '@modules/authentication/controller/authentication.controller';
import { AuthenticationService } from '@modules/authentication/services/authentication.service';
import { KPisController } from '@modules/analytics/sessions/kpis/controller/kpis.controller';
import { KpisService } from '@modules/analytics/sessions/kpis/service/kpis.service';
import { UserController } from '@modules/users/controller/user.controller';
import { UserService } from '@modules/users/service/user.service';
import { AuthenticatorGuard } from '@modules/users/guards/authenticator.guard';
import { I18nService } from '@modules/i18n/i18n.service';

describe('versioned HTTP API', () => {
  let harness: NestHttpHarness;

  beforeAll(async () => {
    harness = await createNestHttpHarness(
      Test.createTestingModule({
        controllers: [AuthenticationController, UserController, KPisController],
        providers: [
          { provide: AuthenticationService, useValue: {} },
          { provide: UserService, useValue: {} },
          { provide: KpisService, useValue: { retrieve: jest.fn().mockResolvedValue({}) } },
          { provide: I18nService, useValue: {} },
          ExceptionResponseMapper,
          { provide: APP_FILTER, useClass: AppExceptionFilter },
        ],
      })
        .overrideGuard(AuthenticatorGuard)
        .useValue({
          canActivate: () => {
            throw new UnauthorizedException('Authorization token is required.');
          },
        }),
    );
  });

  afterAll(async () => {
    if (harness) await harness.close();
  });

  it.each([
    'confirm-forgot-password',
    'confirm-sign-up',
    'forgot-password',
    'refresh-token',
    'resend-confirmation-code',
    'sign-in',
    'sign-up',
  ])('exposes POST /api/v1/auth/%s with the existing validation boundary', async (path) => {
    await request(harness.server).post(`/api/v1/auth/${path}`).send({}).expect(400);
  });

  it.each([
    ['GET', '/api/v1/users/me'],
    ['GET', '/api/v1/users/phone/registered'],
    ['PUT', '/api/v1/users/me'],
    ['PATCH', '/api/v1/users/status'],
    ['GET', '/api/v1/kpis/kpis'],
  ])('keeps the guard on %s %s', async (method, path) => {
    const response =
      method === 'GET'
        ? await request(harness.server).get(path)
        : method === 'PUT'
          ? await request(harness.server).put(path)
          : await request(harness.server).patch(path);

    expect(response.status).toBe(401);
    const body = response.body as { messages?: unknown };
    expect(body.messages).toEqual(['Authorization token is required.']);
  });

  it.each([
    ['POST', '/sign-in'],
    ['GET', '/users/me'],
    ['GET', '/analytics/sessions/kpis/kpis'],
  ])('rejects legacy route %s %s', async (method, path) => {
    const response =
      method === 'POST'
        ? await request(harness.server).post(path)
        : await request(harness.server).get(path);

    expect(response.status).toBe(404);
  });
});
