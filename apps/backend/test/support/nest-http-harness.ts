import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import type { TestingModuleBuilder } from '@nestjs/testing';
import { configureApplication } from '../../src/main-configuration';

export interface NestHttpHarness {
  app: INestApplication;
  server: Server;
  close: () => Promise<void>;
}

export async function createNestHttpHarness(
  builder: TestingModuleBuilder,
  configure = configureApplication,
): Promise<NestHttpHarness> {
  const module = await builder.compile();
  const app = module.createNestApplication();

  configure(app);
  await app.init();

  return {
    app,
    server: app.getHttpServer() as Server,
    close: () => app.close(),
  };
}
