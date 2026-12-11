// Copyright (c) 2026, Emily Machuca

import { Global, Module } from '@nestjs/common';
import { I18nService } from './i18n.service';

@Global()
@Module({
  exports: [I18nService],
  providers: [I18nService],
})
export class I18nModule {}
