// Copyright (c) 2026, MediAlert

import { VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { SwaggerModule } from '@nestjs/swagger';
import { AuthenticationController } from '../modules/authentication/controller';
import { AuthenticationService } from '../modules/authentication/services/authentication.service';
import { KPisController } from '../modules/analytics/sessions/kpis/controller/kpis.controller';
import { KpisService } from '../modules/analytics/sessions/kpis/service/kpis.service';
import { UserController } from '../modules/users/controller/user.controller';
import { UserService } from '../modules/users/service/user.service';
import { AuthenticatorGuard } from '../modules/users/guards/authenticator.guard';
import { RolesGuard } from '../modules/users/guards/roles.guard';
import { configureOpenApi, createOpenApiDocument } from './openapi';

describe('OpenAPI contract', () => {
  it('contains exactly the routes exposed by the real API controllers', async () => {
    const builder = Test.createTestingModule({
      controllers: [AuthenticationController, UserController, KPisController],
      providers: [
        { provide: AuthenticationService, useValue: {} },
        { provide: UserService, useValue: {} },
        { provide: KpisService, useValue: {} },
        { provide: AuthenticatorGuard, useValue: {} },
        { provide: RolesGuard, useValue: {} },
      ],
    })
      .overrideGuard(AuthenticatorGuard)
      .useValue({})
      .overrideGuard(RolesGuard)
      .useValue({});
    const module = await builder.compile();
    const app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI });

    const document = createOpenApiDocument(app);
    const paths = Object.keys(document.paths).sort();
    const schemas = document.components?.schemas as Record<
      string,
      { required?: string[]; properties?: Record<string, { description?: string }> }
    >;
    const responseSchema = (path: string, method: 'get' | 'post' | 'put', status: string) => {
      const operation = document.paths[path]?.[method] as unknown as {
        responses: Record<string, { content?: Record<string, { schema?: unknown }> }>;
      };
      return operation.responses[status].content?.['application/json']?.schema;
    };

    expect(paths).toEqual([
      '/api/v1/auth/confirm-forgot-password',
      '/api/v1/auth/confirm-sign-up',
      '/api/v1/auth/forgot-password',
      '/api/v1/auth/refresh-token',
      '/api/v1/auth/resend-confirmation-code',
      '/api/v1/auth/sign-in',
      '/api/v1/auth/sign-out',
      '/api/v1/auth/sign-up',
      '/api/v1/kpis/kpis',
      '/api/v1/users/me',
      '/api/v1/users/phone/registered',
      '/api/v1/users/status',
    ]);
    const methods = Object.values(document.paths).flatMap((path) =>
      Object.keys(path).filter((key) =>
        ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'].includes(key),
      ),
    );
    expect(paths).toHaveLength(12);
    expect(methods).toHaveLength(13);
    expect(document.components?.securitySchemes).toHaveProperty('access-token');
    expect(document.components?.schemas).toHaveProperty('LoginUserResponse');
    expect(document.components?.schemas).toHaveProperty('UserProfileResponse');
    expect(document.components?.schemas).not.toHaveProperty('UserResponseDto');
    expect(schemas.LoginUserResponse.required).toEqual([
      'id',
      'email',
      'firstName',
      'lastName',
      'phone',
      'roleType',
    ]);
    expect(schemas.UserProfileResponse.required).toEqual([
      'id',
      'address',
      'createdAt',
      'deletedAt',
      'email',
      'firstName',
      'lastName',
      'passwordUpdatedAt',
      'phone',
      'profilePictureUrl',
      'status',
      'updatedAt',
      'roleType',
    ]);
    expect(responseSchema('/api/v1/auth/sign-in', 'post', '201')).toEqual({
      type: 'object',
      properties: {
        user: { $ref: '#/components/schemas/LoginUserResponse' },
        token: { $ref: '#/components/schemas/AuthenticationTokenResponseDto' },
      },
      required: ['user', 'token'],
    });
    expect(responseSchema('/api/v1/users/me', 'get', '200')).toEqual({
      $ref: '#/components/schemas/UserProfileResponse',
    });
    expect(responseSchema('/api/v1/users/me', 'put', '200')).toEqual({
      $ref: '#/components/schemas/UserProfileResponse',
    });
    expect(document.paths['/api/v1/auth/sign-out'].post?.description).toContain(
      'either an Authorization Bearer access token, a body refreshToken, or both',
    );
    expect(document.paths['/api/v1/auth/sign-out'].post?.description).toContain(
      'Cognito requires the body refreshToken',
    );
    expect(document.paths['/api/v1/auth/sign-out'].post?.security).toEqual([
      { 'access-token': [] },
      {},
    ]);
    expect(schemas.SignOutParametersDto.properties?.refreshToken?.description).toContain(
      'required when AUTH_PROVIDER=cognito',
    );
    expect(document.paths['/api/v1/users/me'].get?.security).toEqual([{ 'access-token': [] }]);
    expect(document.paths['/api/v1/kpis/kpis'].get?.responses).toHaveProperty('403');

    const serialized = JSON.stringify(document);
    for (const internalField of [
      'passwordHash',
      'cognitoSubject',
      'providerRegistrationStartedAt',
      'JWT_ACCESS_SECRET',
      'JWT_ID_SECRET',
      'COGNITO_CLIENT_SECRET',
    ]) {
      expect(serialized).not.toContain(internalField);
    }
    expect(serialized).not.toContain('openapi-access-secret');

    await app.close();
  });

  it('does not mount Swagger UI or the JSON document when disabled', () => {
    const setup = jest.spyOn(SwaggerModule, 'setup');
    const config = { get: jest.fn().mockReturnValue(false) } as never;

    expect(configureOpenApi({} as never, config)).toBeUndefined();
    expect(setup).not.toHaveBeenCalled();
    setup.mockRestore();
  });
});
