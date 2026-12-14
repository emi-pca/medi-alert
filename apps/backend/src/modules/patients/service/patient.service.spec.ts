// Copyright (c) 2026, Emily Machuca

import { RoleType, UserStatus, type Patient, type User } from '../../../integrations/database';
import { I18nService } from '../../i18n/i18n.service';
import { UsersRepository } from '../../users';
import { PatientRepository } from '../repository/patient.repository';
import {
  InsuranceProviderNotFoundError,
  PatientAlreadyExistsError,
  PatientUserNotFoundError,
  PatientUserRoleMismatchError,
  PatientUserStatusInvalidError,
} from './error/patient.error';
import { PatientService } from './patient.service';

describe('PatientService', () => {
  const findUserById = jest.fn();
  const findRoleType = jest.fn();
  const findPatientByUserId = jest.fn();
  const insuranceProviderExists = jest.fn();
  const createPatient = jest.fn();
  const userRepository = {
    findById: findUserById,
  } as unknown as UsersRepository;
  const patientRepository = {
    findRoleType,
    findByUserId: findPatientByUserId,
    insuranceProviderExists,
    create: createPatient,
  } as unknown as PatientRepository;
  const service = new PatientService({} as I18nService, userRepository, patientRepository);

  const user = {
    id: 'user-id',
    roleId: 'role-id',
    status: UserStatus.ACTIVE,
  } as User;
  const patient = {
    id: 'patient-id',
    userId: user.id,
  } as Patient;

  beforeEach(() => {
    jest.clearAllMocks();
    findUserById.mockResolvedValue(user);
    findRoleType.mockResolvedValue(RoleType.PATIENT);
    findPatientByUserId.mockResolvedValue(null);
    insuranceProviderExists.mockResolvedValue(true);
    createPatient.mockResolvedValue(patient);
  });

  it('rejects a user that does not exist', async () => {
    findUserById.mockResolvedValue(null);

    await expect(service.create(user.id, {})).rejects.toBeInstanceOf(PatientUserNotFoundError);
    expect(findRoleType).not.toHaveBeenCalled();
  });

  it('rejects a user with a non-patient role', async () => {
    findRoleType.mockResolvedValue(RoleType.PARAMEDIC);

    await expect(service.create(user.id, {})).rejects.toBeInstanceOf(PatientUserRoleMismatchError);
  });

  it('rejects an inactive patient user', async () => {
    findUserById.mockResolvedValue({
      ...user,
      status: UserStatus.INACTIVE,
    });

    await expect(service.create(user.id, {})).rejects.toBeInstanceOf(PatientUserStatusInvalidError);
  });

  it('rejects a user with an existing patient profile', async () => {
    findPatientByUserId.mockResolvedValue({ id: patient.id });

    await expect(service.create(user.id, {})).rejects.toBeInstanceOf(PatientAlreadyExistsError);
    expect(createPatient).not.toHaveBeenCalled();
  });

  it('rejects an unknown insurance provider', async () => {
    insuranceProviderExists.mockResolvedValue(false);

    await expect(
      service.create(user.id, { insuranceProviderId: 'insurance-id' }),
    ).rejects.toBeInstanceOf(InsuranceProviderNotFoundError);
    expect(createPatient).not.toHaveBeenCalled();
  });

  it('creates a patient through the repository after validation', async () => {
    const parameters = {
      clinicalHistory: 'No relevant history',
      allergies: 'None known',
      insuranceProviderId: 'insurance-id',
    };

    await expect(service.create(user.id, parameters)).resolves.toBe(patient);
    expect(createPatient).toHaveBeenCalledWith(user.id, parameters);
  });
});
