// Copyright (c) 2026, Emily Machuca

import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Database } from './database';

@Global()
@Module({
  imports: [ConfigModule],
  exports: [Database],
  providers: [Database],
})
export class DatabaseModule {}
