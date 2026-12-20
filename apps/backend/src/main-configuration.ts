// Copyright (c) 2026, MediAlert

import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';

/** Applies the shared HTTP boundary configuration used by production and integration tests. */
export function configureApplication(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      stopAtFirstError: true,
    }),
  );
}
