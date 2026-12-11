// Copyright (c) 2026, Emily Machuca

import { AuthModule } from '@integrations/auth/auth.module';
import { DatabaseModule } from '@integrations/database';
import { Module } from '@nestjs/common';
import { I18nModule } from '@modules/i18n';
import { AuthenticationController } from './controller/authentication.controller';
import { AuthenticationService } from './services/authentication.service';
import { UsersModule, UsersRepository } from '@modules/users';

@Module({
  controllers: [AuthenticationController],
  imports: [AuthModule, DatabaseModule, I18nModule, UsersModule],
  providers: [AuthenticationService, UsersRepository],
})
export class AuthenticationModule {}
