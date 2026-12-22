// Copyright (c) 2026, MediAlert

import { DatabaseModule } from '@integrations/database';
import { AuthModule } from '@integrations/auth/auth.module';
import { I18nModule } from '@modules/i18n';
import { UsersModule } from '@modules/users';
import { KPisController } from './kpis/controller/kpis.controller';
import { KpisService } from './kpis/service/kpis.service';
import { Module } from '@nestjs/common';

@Module({
  controllers: [KPisController],
  imports: [AuthModule, DatabaseModule, I18nModule, UsersModule],
  providers: [KpisService],
})
export class SessionsModule {}
