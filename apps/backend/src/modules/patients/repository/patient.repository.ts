// Copyright (c) 2026, Emily Machuca

import { Database, type Patient, RoleType } from '@integrations/database';
import { Injectable } from '@nestjs/common';

export type CreatePatientParametersDto = {
  clinicalHistory?: string;
  allergies?: string;
  insuranceProviderId?: string;
};

@Injectable()
export class PatientRepository {
  constructor(private readonly database: Database) {}

  async findRoleType(roleId: string): Promise<RoleType | null> {
    const role = await this.database.role.findUnique({
      where: { id: roleId },
      select: { type: true },
    });

    return role?.type ?? null;
  }

  async findByUserId(userId: string): Promise<Pick<Patient, 'id'> | null> {
    return this.database.patient.findUnique({
      where: { userId },
      select: { id: true },
    });
  }

  async insuranceProviderExists(insuranceProviderId: string): Promise<boolean> {
    const insuranceProvider = await this.database.insuranceProvider.findUnique({
      where: { id: insuranceProviderId },
      select: { id: true },
    });

    return insuranceProvider !== null;
  }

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
