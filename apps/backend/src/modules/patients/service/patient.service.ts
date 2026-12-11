// Copyright (c) 2026, Emily Machuca

import { Database, RoleType, UserStatus } from '@integrations/database';
import { Patient } from '@prisma/client';
import { I18nService } from '@modules/i18n/i18n.service';
import { UsersRepository } from '@modules/users';
import { Injectable } from '@nestjs/common';
import {
  InsuranceProviderNotFoundError,
  PatientAlreadyExistsError,
  PatientUserNotFoundError,
  PatientUserRoleMismatchError,
  PatientUserStatusInvalidError,
} from './error/patient.error';

export type CreatePatientParametersDto = {
  clinicalHistory?: string;
  allergies?: string;
  insuranceProviderId?: string;
};

@Injectable()
export class PatientService {
  // MARK: - Constructor

  /**
   * Creates a new {@link UserService}.
   *
   * @param database - The database client used to run transactions. Injected at
   * runtime to support inversion of control and enable testability.
   * @param i18nService - The i18n service used to resolve localized messages
   * for user-facing responses (e.g. workspace names, error messages).
   * @param userRepository - The repository responsible for user persistence
   * and lookup operations.
   */
  constructor(
    private readonly database: Database,
    private readonly i18nService: I18nService,
    private readonly userRepository: UsersRepository,
  ) {}

  // MARK: - Instance methods

  /**
   * Creates a patient profile linked to an existing user.
   *
   * Validation flow:
   * - User must exist
   * - User role must be PATIENT
   * - User status must be ACTIVE
   * - User must not have a patient profile yet
   * - insuranceProviderId, when provided, must exist
   */
  async create(userId: string, parameters: CreatePatientParametersDto): Promise<Patient> {
    const user = await this.userRepository.findById(userId);

    if (!user) throw new PatientUserNotFoundError();

    const role = await this.database.role.findUnique({
      where: { id: user.roleId },
      select: { type: true },
    });

    if (!role || role.type !== RoleType.PATIENT) {
      throw new PatientUserRoleMismatchError();
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new PatientUserStatusInvalidError();
    }

    const existingPatient = await this.database.patient.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (existingPatient) throw new PatientAlreadyExistsError();

    if (parameters.insuranceProviderId) {
      const insuranceProvider = await this.database.insuranceProvider.findUnique({
        where: { id: parameters.insuranceProviderId },
        select: { id: true },
      });

      if (!insuranceProvider) throw new InsuranceProviderNotFoundError();
    }

    return this.database.patient.create({
      data: {
        userId,
        clinicalHistory: parameters.clinicalHistory,
        allergies: parameters.allergies,
        insuranceProviderId: parameters.insuranceProviderId,
      },
    });
  }
}
