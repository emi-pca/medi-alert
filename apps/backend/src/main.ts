// Copyright (c) 2026, MediAlert

import { AppModule } from './modules/app/app.module';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import type { AppConfiguration } from './config/configuration';
import { configureApplication } from './main-configuration';
import { configureOpenApi } from './openapi/openapi';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService<AppConfiguration>);

  app.enableShutdownHooks();
  configureApplication(app);
  configureOpenApi(app, configService);

  await app.listen(configService.getOrThrow<number>('PORT'));
}

void bootstrap();
