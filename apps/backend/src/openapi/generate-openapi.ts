// Copyright (c) 2026, MediAlert

import { NestFactory } from '@nestjs/core';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { AppModule } from '../modules/app/app.module';
import { configureApplication } from '../main-configuration';
import { createOpenApiDocument } from './openapi';

/** Generates the checked-in OpenAPI JSON from the real NestJS controllers. */
async function generate(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  configureApplication(app);
  const document = createOpenApiDocument(app);
  const outputPath = path.resolve(process.cwd(), '../../docs/backend/openapi.json');
  await writeFile(outputPath, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
  await app.close();
}

void generate();
