// Copyright (c) 2026, MediAlert

import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { RoleType, UserStatus } from '@integrations/database';
import {
  ConfirmSignUpParametersDto,
  EmailAndPasswordCredentialDto,
  RefreshTokenParametersDto,
  SignupParametersDto,
} from '@modules/authentication/dtos/parameters';
import {
  IsPhoneRegisteredDto,
  UpdateUserParametersDto,
  UpdateUserStatusDto,
} from '@modules/users/dtos/parameters';

/** Validates a plain request payload using the production DTO transformation path. */
async function validateDto(dto: new () => object, payload: unknown): Promise<ValidationError[]> {
  const instance = plainToInstance(dto, payload);

  return validate(instance, {
    whitelist: true,
    forbidNonWhitelisted: true,
    stopAtFirstError: true,
  });
}

/** Returns the names of properties that failed validation. */
function errorProperties(errors: ValidationError[]): string[] {
  return errors.map((error) => error.property);
}

describe('Authentication and Users DTO validation', () => {
  it('accepts valid international signup names without transforming credentials', async () => {
    const payload = {
      roleType: RoleType.PATIENT,
      email: 'user@example.com',
      firstName: 'Ana María',
      lastName: "O'Connor-Smith",
      password: 'ValidPass1!',
      phone: '+573001234567',
    };

    const errors = await validateDto(SignupParametersDto, payload);

    expect(errors).toHaveLength(0);
    expect(plainToInstance(SignupParametersDto, payload).password).toBe(payload.password);
  });

  it.each([
    [
      'sign-in password',
      EmailAndPasswordCredentialDto,
      { email: 'user@example.com', password: '' },
    ],
    [
      'confirmation code',
      ConfirmSignUpParametersDto,
      { email: 'user@example.com', confirmationCode: '  ' },
    ],
    ['refresh token', RefreshTokenParametersDto, { idToken: 42, refreshToken: 'token' }],
    ['phone number', IsPhoneRegisteredDto, { phone: false }],
  ])('rejects invalid scalar types or empty opaque values for %s', async (_name, dto, payload) => {
    const errors = await validateDto(dto, payload);

    expect(errors.length).toBeGreaterThan(0);
  });

  it('rejects invalid signup names and unknown top-level properties', async () => {
    const errors = await validateDto(SignupParametersDto, {
      roleType: RoleType.PATIENT,
      email: 'user@example.com',
      firstName: { value: 'Ana' },
      lastName: 'Smith',
      password: 'ValidPass1!',
      phone: '+573001234567',
      isAdmin: true,
    });

    expect(errorProperties(errors)).toEqual(expect.arrayContaining(['firstName', 'isAdmin']));
  });

  it('validates nested user addresses and rejects arrays and unknown properties', async () => {
    const errors = await validateDto(UpdateUserParametersDto, {
      firstName: 'Ana María',
      lastName: "O'Connor-Smith",
      phone: '+573001234567',
      address: [
        {
          addressLine: 'Main Street 1',
          city: 'Bogotá',
          countryCode: 'CO',
          countryName: 'Colombia',
          provinceCode: 'CUN',
          provinceName: 'Cundinamarca',
        },
      ],
    });

    expect(errorProperties(errors)).toContain('address');

    const nestedErrors = await validateDto(UpdateUserParametersDto, {
      firstName: 'Ana María',
      lastName: "O'Connor-Smith",
      phone: '+573001234567',
      address: {
        addressLine: 'Main Street 1',
        city: 'Bogotá',
        countryCode: 'CO',
        countryName: 'Colombia',
        provinceCode: 'CUN',
        provinceName: 'Cundinamarca',
        internalUserId: 'private-value',
      },
    });

    expect(nestedErrors).toHaveLength(1);
    expect(nestedErrors[0]?.children?.[0]?.property).toBe('internalUserId');
  });

  it('preserves the existing nullable optional address behavior', async () => {
    const errors = await validateDto(UpdateUserParametersDto, {
      firstName: 'Ana',
      lastName: 'Smith',
      phone: '+573001234567',
      address: null,
    });

    expect(errors).toHaveLength(0);
  });

  it('accepts known user statuses and rejects invalid enum values', async () => {
    const validErrors = await validateDto(UpdateUserStatusDto, { status: UserStatus.ACTIVE });
    const invalidErrors = await validateDto(UpdateUserStatusDto, { status: 'ADMINISTRATOR' });

    expect(validErrors).toHaveLength(0);
    expect(invalidErrors).toHaveLength(1);
  });
});
