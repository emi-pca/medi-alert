// Copyright (c) 2026, MediAlert

import { AuthModule } from '@integrations/auth/auth.module';
import { DatabaseModule } from '@integrations/database';
import { Module } from '@nestjs/common';
import { I18nModule } from '@modules/i18n';
import { SessionsModule } from './sessions/sessions.module';

@Module({
  imports: [AuthModule, DatabaseModule, I18nModule, SessionsModule],
})
export class AnalyticsModule {}
