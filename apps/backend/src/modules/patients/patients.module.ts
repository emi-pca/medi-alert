// Copyright (c) 2026, Emily Machuca

import { Module } from '@nestjs/common';
import { DatabaseModule } from '@integrations/database';
import { I18nModule } from '@modules/i18n';
import { AuthModule } from '@integrations/auth/auth.module';
import { UserService } from '@modules/users/service/user.service';
import { UsersRepository } from '@modules/users';
import { AuthenticatorGuard } from '@modules/users/guards/authenticator.guard';
import { PatientController } from './controller/patient.controller';
import { PatientRepository } from './repository/patient.repository';
import { PatientService } from './service/patient.service';

@Module({
  controllers: [PatientController],
  imports: [AuthModule, DatabaseModule, I18nModule],
  exports: [PatientService, PatientRepository, UsersRepository, UserService],
  providers: [AuthenticatorGuard, PatientRepository, PatientService, UsersRepository, UserService],
})
export class PatientsModule {}
