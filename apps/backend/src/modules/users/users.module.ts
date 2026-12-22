// Copyright (c) 2026, MediAlert

import { Module } from '@nestjs/common';
import { DatabaseModule } from '@integrations/database';
import { AuthModule } from '@integrations/auth/auth.module';
import { I18nModule } from '@modules/i18n';
import { UsersRepository } from './repository/users.repository';
import { UserController } from './controller/user.controller';
import { UserService } from './service/user.service';
import { AuthenticatorGuard } from './guards/authenticator.guard';
import { RolesGuard } from './guards/roles.guard';
import { ConfigModule } from '@nestjs/config';

@Module({
  controllers: [UserController],
  imports: [AuthModule, DatabaseModule, I18nModule, ConfigModule],
  exports: [UsersRepository, UserService, AuthenticatorGuard, RolesGuard],
  providers: [UsersRepository, UserService, AuthenticatorGuard, RolesGuard],
})
export class UsersModule {}
