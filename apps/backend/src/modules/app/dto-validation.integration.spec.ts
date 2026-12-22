// Copyright (c) 2026, MediAlert

import type { Server } from 'node:http';
import { APP_FILTER } from '@nestjs/core';
import { Body, Controller, INestApplication, Module, Post, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { I18nService } from '@modules/i18n/i18n.service';
import { SignupParametersDto } from '@modules/authentication/dtos/parameters';
import { UpdateUserParametersDto } from '@modules/users/dtos/parameters';
import { AppExceptionFilter } from './filter/exception.filter';
import { ExceptionResponseMapper } from './filter/exception-response.mapper';
import request from 'supertest';

/** Controller used to exercise the production DTO boundary without external services. */
@Controller('dto-probe')
class DtoProbeController {
  /** Returns a validated signup payload to prove the controller was reached. */
  @Post('signup')
  signup(@Body() body: SignupParametersDto): SignupParametersDto {
    return body;
  }

  /** Returns a validated user update payload to prove nested validation succeeded. */
  @Post('user-update')
  userUpdate(@Body() body: UpdateUserParametersDto): UpdateUserParametersDto {
    return body;
  }
}

/** Test module matching the production filter registration and validation boundary. */
@Module({
  controllers: [DtoProbeController],
  providers: [
    ExceptionResponseMapper,
    {
      provide: I18nService,
      useValue: { authentication: {}, common: {}, user: {}, workspaces: {} },
    },
    { provide: APP_FILTER, useClass: AppExceptionFilter },
  ],
})
class DtoValidationProbeModule {}

describe('DTO validation HTTP integration', () => {
  let app: INestApplication;
  let server: Server;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [DtoValidationProbeModule],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        stopAtFirstError: true,
      }),
    );
    await app.init();
    server = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await app.close();
  });

  it('allows a valid signup request to reach the controller', async () => {
    await request(server)
      .post('/dto-probe/signup')
      .send({
        roleType: 'PATIENT',
        email: 'user@example.com',
        firstName: 'Ana María',
        lastName: "O'Connor-Smith",
        password: 'ValidPass1!',
        phone: '+573001234567',
      })
      .expect(201)
      .expect((response) => {
        const body = response.body as unknown as { firstName: string; password: string };
        expect(body.firstName).toBe('Ana María');
        expect(body.password).toBe('ValidPass1!');
      });
  });

  it('rejects invalid scalar input before the controller executes', async () => {
    await request(server)
      .post('/dto-probe/signup')
      .send({
        roleType: 'PATIENT',
        email: 'user@example.com',
        firstName: { value: 'Ana' },
        lastName: 'Smith',
        password: 'ValidPass1!',
        phone: '+573001234567',
      })
      .expect(400)
      .expect((response) => {
        const body = response.body as unknown as {
          statusCode: number;
          error: string;
          messages: string[];
        };
        expect(body.statusCode).toBe(400);
        expect(body.error).toBe('Bad Request');
        expect(body.messages.join(' ')).not.toContain('Ana');
      });
  });

  it.each(['PARAMEDIC', 'DRIVER', 'ADMIN'])(
    'rejects public %s registration roles before the controller executes',
    async (roleType) => {
      await request(server)
        .post('/dto-probe/signup')
        .send({
          roleType,
          email: 'user@example.com',
          firstName: 'Ana',
          lastName: 'Smith',
          password: 'ValidPass1!',
          phone: '+573001234567',
        })
        .expect(400);
    },
  );

  it('rejects unknown top-level and nested properties', async () => {
    await request(server)
      .post('/dto-probe/user-update')
      .send({
        firstName: 'Ana',
        lastName: 'Smith',
        phone: '+573001234567',
        role: 'ADMIN',
        status: 'ACTIVE',
        cognitoSubject: 'cognito-subject',
        passwordHash: 'hash-must-not-be-accepted',
        address: {
          addressLine: 'Main Street 1',
          city: 'Bogotá',
          countryCode: 'CO',
          countryName: 'Colombia',
          provinceCode: 'CUN',
          provinceName: 'Cundinamarca',
          internalUserId: 'private-value',
        },
      })
      .expect(400)
      .expect((response) => {
        const body = response.body as unknown as { statusCode: number; messages: string[] };
        expect(body.statusCode).toBe(400);
        expect(body.messages.join(' ')).not.toContain('private-value');
      });
  });

  it('rejects arrays where a nested address object is required', async () => {
    await request(server)
      .post('/dto-probe/user-update')
      .send({
        firstName: 'Ana',
        lastName: 'Smith',
        phone: '+573001234567',
        address: [],
      })
      .expect(400);
  });

  it('preserves the existing address nullability behavior', async () => {
    await request(server)
      .post('/dto-probe/user-update')
      .send({
        firstName: 'Ana',
        lastName: 'Smith',
        phone: '+573001234567',
        address: null,
      })
      .expect(201)
      .expect((response) => {
        const body = response.body as unknown as { address: null };
        expect(body.address).toBeNull();
      });
  });
});
