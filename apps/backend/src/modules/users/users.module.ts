// Copyright (c) 2026, Emily Machuca

import { Module } from '@nestjs/common';
import { DatabaseModule } from '@integrations/database';
import { AuthModule } from '@integrations/auth/auth.module';
import { I18nModule } from '@modules/i18n';
import { UsersRepository } from './repository/users.repository';
import { UserController } from './controller/user.controller';
import { UserService } from './service/user.service';
import { AuthenticatorGuard } from './guards/authenticator.guard';

@Module({
  controllers: [UserController],
  imports: [AuthModule, DatabaseModule, I18nModule],
  exports: [UsersRepository, UserService],
  providers: [UsersRepository, UserService, AuthenticatorGuard],
})
export class UsersModule {}
