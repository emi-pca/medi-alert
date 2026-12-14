// Copyright (c) 2026, Emily Machuca

import { AuthenticationModule } from '@modules/authentication';
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AcceptLanguageResolver, I18nModule, I18nJsonLoader } from 'nestjs-i18n';
import { ConfigModule } from '@nestjs/config';
import { AppService } from './app.service';
import * as path from 'path';
import { AnalyticsModule } from '@modules/analytics';
import { validateConfiguration } from '../../config/configuration';
import { AppExceptionFilter } from './filter/exception.filter';
import { ExceptionResponseMapper } from './filter/exception-response.mapper';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: `env/.env.${process.env.NODE_ENV ?? 'development'}`,
      isGlobal: true,
      validate: validateConfiguration,
    }),
    AnalyticsModule,
    AuthenticationModule,
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loader: I18nJsonLoader,
      resolvers: [AcceptLanguageResolver],
      fallbacks: {
        'en-*': 'en',
        'es-*': 'es',
      },
      loaderOptions: {
        path: path.join(process.cwd(), 'src', 'i18n'),
        watch: true,
      },
    }),
  ],
  providers: [
    AppService,
    ExceptionResponseMapper,
    {
      provide: APP_FILTER,
      useClass: AppExceptionFilter,
    },
  ],
})
export class AppModule {}
