// Copyright (c) 2026, Emily Machuca

import { Module } from '@nestjs/common';
import { DatabaseModule } from '@integrations/database';
import { I18nModule } from '@modules/i18n';
import { AuthModule } from '@integrations/auth/auth.module';
import { UserService } from '@modules/users/service/user.service';
import { UsersRepository } from '@modules/users';
import { AuthenticatorGuard } from '@modules/users/guards/authenticator.guard';
import { PatientController } from './controller/patient.controller';

@Module({
  controllers: [PatientController],
  imports: [AuthModule, DatabaseModule, I18nModule],
  exports: [UsersRepository, UserService],
  providers: [UsersRepository, UserService, AuthenticatorGuard],
})
export class PatientsModule {}
