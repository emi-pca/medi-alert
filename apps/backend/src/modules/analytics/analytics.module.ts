// Copyright (c) 2026, Emily Machuca

import { AuthModule } from '@integrations/auth/auth.module';
import { DatabaseModule } from '@integrations/database';
import { Module } from '@nestjs/common';
import { I18nModule } from '@modules/i18n';
import { RouterModule } from '@nestjs/core';
import { SessionsModule } from './sessions/sessions.module';

@Module({
  imports: [
    AuthModule,
    DatabaseModule,
    I18nModule,
    RouterModule.register([{ path: 'analytics/sessions', module: SessionsModule }]),
  ],
})
export class AnalyticsModule {}
