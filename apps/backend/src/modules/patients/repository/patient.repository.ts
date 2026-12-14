// Copyright (c) 2026, Emily Machuca

import { Database, type Patient, RoleType } from '@integrations/database';
import { Injectable } from '@nestjs/common';

/** Input fields accepted when creating a patient profile. */
export type CreatePatientParametersDto = {
  clinicalHistory?: string;
  allergies?: string;
  insuranceProviderId?: string;
};

/**
 * Persistence boundary for patient creation and its prerequisite lookups.
 *
 * Patient use cases depend on this repository instead of accessing Prisma
 * models directly. This keeps database queries and persistence-specific
 * projections inside the Backend integration boundary.
 */
@Injectable()
export class PatientRepository {
  /**
   * @param database - Database integration used for patient persistence.
   */
  constructor(private readonly database: Database) {}

  /**
   * Resolves the domain role assigned to a user role record.
   *
   * @param roleId - The persisted role identifier owned by the user record.
   * @returns The role type, or null when the role no longer exists.
   */
  async findRoleType(roleId: string): Promise<RoleType | null> {
    const role = await this.database.role.findUnique({
      where: { id: roleId },
      select: { type: true },
    });

    return role?.type ?? null;
  }

  /**
   * Checks whether a patient profile is already linked to a user.
   *
   * Only the identifier is selected because the application needs existence
   * information and must not load unrelated patient data.
   *
   * @param userId - The user identifier used by the unique patient relation.
   * @returns The patient identifier when found, otherwise null.
   */
  async findByUserId(userId: string): Promise<Pick<Patient, 'id'> | null> {
    return this.database.patient.findUnique({
      where: { userId },
      select: { id: true },
    });
  }

  /**
   * Checks whether an insurance provider can be referenced by a patient.
   *
   * @param insuranceProviderId - The provider identifier from the use-case input.
   * @returns True when the provider exists, otherwise false.
   */
  async insuranceProviderExists(insuranceProviderId: string): Promise<boolean> {
    const insuranceProvider = await this.database.insuranceProvider.findUnique({
      where: { id: insuranceProviderId },
      select: { id: true },
    });

    return insuranceProvider !== null;
  }

  /**
   * Persists a patient profile after application-level validation completes.
   *
   * @param userId - The existing user that owns the patient profile.
   * @param parameters - The validated patient fields to persist.
   * @returns The newly created patient record.
   */
  async create(userId: string, parameters: CreatePatientParametersDto): Promise<Patient> {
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
