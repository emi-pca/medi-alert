// Copyright (c) 2026, MediAlert

import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Database, DatabaseModule } from '@integrations/database';
import { Authenticatable } from './authenticatable';
import { CognitoAuthenticatable } from './cognito/cognito-authenticatable';
import { LocalAuthenticatable } from './local/local-authenticatable';

@Module({
  imports: [DatabaseModule],
  exports: [Authenticatable],
  providers: [
    {
      inject: [ConfigService, Database],
      provide: Authenticatable,
      useFactory: (config: ConfigService, database: Database) => {
        const provider = config.getOrThrow<'local' | 'cognito'>('AUTH_PROVIDER');
        if (provider === 'local') return new LocalAuthenticatable(database, config);

        return new CognitoAuthenticatable({
          clientId: config.getOrThrow('COGNITO_CLIENT_ID'),
          clientPoolId: config.getOrThrow('COGNITO_USER_POOL_ID'),
          clientSecret: config.getOrThrow('COGNITO_CLIENT_SECRET'),
          region: config.getOrThrow('COGNITO_REGION'),
        });
      },
    },
  ],
})
export class AuthModule {}
