// Copyright (c) 2026, Emily Machuca

import { RoleType, UserStatus, type Patient } from '@integrations/database';
import { I18nService } from '@modules/i18n/i18n.service';
import { UsersRepository } from '@modules/users';
import { Injectable } from '@nestjs/common';
import {
  PatientRepository,
  type CreatePatientParametersDto,
} from '../repository/patient.repository';
import {
  InsuranceProviderNotFoundError,
  PatientAlreadyExistsError,
  PatientUserNotFoundError,
  PatientUserRoleMismatchError,
  PatientUserStatusInvalidError,
} from './error/patient.error';

@Injectable()
export class PatientService {
  // MARK: - Constructor

  /**
   * Creates a new {@link PatientService}.
   *
   * @param i18nService - The i18n service used to resolve localized messages
   * for user-facing responses (e.g. workspace names, error messages).
   * @param userRepository - The repository responsible for user persistence
   * and lookup operations.
   * @param patientRepository - Repository responsible for patient persistence
   * and role or insurance-provider lookups.
   */
  constructor(
    private readonly i18nService: I18nService,
    private readonly userRepository: UsersRepository,
    private readonly patientRepository: PatientRepository,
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
   *
   * Persistence is delegated to {@link PatientRepository}; this service owns
   * the ordering of business validations and the application errors exposed by
   * the use case.
   *
   * @param userId - The existing user that will own the patient profile.
   * @param parameters - Optional clinical and insurance information.
   * @returns The newly created patient profile.
   */
  async create(userId: string, parameters: CreatePatientParametersDto): Promise<Patient> {
    const user = await this.userRepository.findById(userId);

    if (!user) throw new PatientUserNotFoundError();

    const roleType = await this.patientRepository.findRoleType(user.roleId);

    if (roleType !== RoleType.PATIENT) {
      throw new PatientUserRoleMismatchError();
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new PatientUserStatusInvalidError();
    }

    const existingPatient = await this.patientRepository.findByUserId(userId);

    if (existingPatient) throw new PatientAlreadyExistsError();

    if (parameters.insuranceProviderId) {
      const insuranceProviderExists = await this.patientRepository.insuranceProviderExists(
        parameters.insuranceProviderId,
      );

      if (!insuranceProviderExists) throw new InsuranceProviderNotFoundError();
    }

    return this.patientRepository.create(userId, parameters);
  }
}
