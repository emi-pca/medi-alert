// Copyright (c) 2026, Emily Machuca

import { DatabaseModule } from '@integrations/database';
import { I18nModule } from '@modules/i18n';
import { KPisController } from './kpis/controller/kpis.controller';
import { KpisService } from './kpis/service/kpis.service';
import { Module } from '@nestjs/common';

@Module({
  controllers: [KPisController],
  imports: [DatabaseModule, I18nModule],
  providers: [KpisService],
})
export class SessionsModule {}
