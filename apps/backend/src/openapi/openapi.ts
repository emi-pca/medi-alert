// Copyright (c) 2026, MediAlert

import { applyDecorators, HttpStatus, INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiResponse, DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import type { AppConfiguration } from '../config/configuration';
import { ApiErrorResponseDto } from '../modules/app/docs/api-error-response.dto';

export const DEFAULT_OPENAPI_PATH = 'docs';

/** Adds the stable MAB-35 error envelope to an operation. */
export function ApiErrorResponses(...statuses: number[]) {
  return applyDecorators(
    ...statuses.map((status) =>
      ApiResponse({
        status,
        description: `MAB-35 error response (${HttpStatus[status] ?? status}).`,
        type: ApiErrorResponseDto,
      }),
    ),
  );
}

/** Creates the versioned OpenAPI document for the real HTTP controllers. */
export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const options = new DocumentBuilder()
    .setTitle('MediAlert Backend API')
    .setDescription(
      [
        'MediAlert API contracts under /api/v1. ',
        'Authentication uses the explicitly selected local or Cognito provider.',
      ].join(''),
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Access Token only.' },
      'access-token',
    )
    .addTag('Authentication', 'Authentication and session lifecycle')
    .addTag('Users', 'Authenticated user and profile operations')
    .addTag('Analytics', 'Administrative analytics')
    .build();

  const document = SwaggerModule.createDocument(app, options, { deepScanRoutes: true });
  const signOut = document.paths['/api/v1/auth/sign-out']?.post;
  if (signOut) {
    // Bearer authentication is optional for local logout because a refresh
    // token may identify the session by itself. Cognito still requires the
    // refresh token, as documented on the request body and operation text.
    signOut.security = [{ 'access-token': [] }, {}];
  }
  return document;
}

/** Enables Swagger only when explicitly allowed by validated configuration. */
export function configureOpenApi(
  app: INestApplication,
  configService: ConfigService<AppConfiguration>,
): OpenAPIObject | undefined {
  const enabled = configService.get<boolean>('SWAGGER_ENABLED') ?? false;
  if (!enabled) return undefined;

  const path = configService.get<string>('SWAGGER_PATH') ?? DEFAULT_OPENAPI_PATH;
  const document = createOpenApiDocument(app);
  SwaggerModule.setup(path, app, document, {
    jsonDocumentUrl: `${path}-json`,
  });
  return document;
}
