// Copyright (c) 2026, MediAlert

import { Prisma } from '@prisma/client';
import { I18nService } from '@modules/i18n/i18n.service';
import { BadRequestException, HttpStatus } from '@nestjs/common';
import { DatabaseEntityConflictError } from '@integrations/database';
import { DecodeTokenError } from '@integrations/auth';
import { UserNotFoundError } from '@modules/users/service/error/user.error';
import { ExceptionResponseMapper } from './exception-response.mapper';

/** Provides deterministic localized messages for mapper unit tests. */
function createI18nStub(language: 'en' | 'es' = 'en'): I18nService {
  return {
    authentication: {
      confirmSignUpFailed: () => 'confirmation failed',
      newPasswordRequired: () => 'new password required',
      accountNotConfirmed: () => 'account not confirmed',
      inactiveUser: () => 'inactive user',
      verifyYourAccount: () => 'verify your account',
      phoneNumberAlreadyRegistered: () => 'phone already registered',
      invalidCredentials: () => 'invalid credentials',
      userAlreadyExists: () => 'user already exists',
      userNotFound: () => 'user not found',
      signupFailed: () => 'signup failed',
    },
    common: {
      validationError: () => 'validation error',
      unauthenticated: () => 'unauthenticated',
      forbidden: () => 'forbidden',
      resourceNotFound: () => 'resource not found',
      conflict: () => 'A record with the same unique identifier already exists.',
      unprocessableEntity: () => 'unprocessable entity',
      rateLimited: () => 'rate limited',
      requestCouldNotBeProcessed: () => 'request could not be processed',
      serviceUnavailable: () => 'The service is temporarily unavailable.',
    },
    user: {
      userNotFound: () => (language === 'es' ? 'Usuario no encontrado' : 'User not found'),
      userStatusUnchanged: () => 'user status unchanged',
      phoneRegistered: () => 'phone registered',
      phoneNotRegistered: () => 'phone not registered',
    },
    workspaces: {
      roleNotFound: () => 'role not found',
      workspaceName: (name: string) => `${name}'s Workspace`,
    },
  } as unknown as I18nService;
}

describe('ExceptionResponseMapper', () => {
  const mapper = new ExceptionResponseMapper(createI18nStub());

  it('normalizes an HTTP exception with multiple messages', () => {
    const mapping = mapper.map(new BadRequestException(['first message', 'second message']));

    expect(mapping).toEqual({
      response: {
        statusCode: HttpStatus.BAD_REQUEST,
        code: 'VALIDATION_ERROR',
        error: 'Bad Request',
        messages: ['first message', 'second message'],
      },
      shouldLog: false,
    });
  });

  it('preserves the framework error label for string HTTP bodies', () => {
    const mapping = mapper.map(new BadRequestException('invalid request'));

    expect(mapping.response).toEqual({
      statusCode: HttpStatus.BAD_REQUEST,
      code: 'VALIDATION_ERROR',
      error: 'Bad Request',
      messages: ['invalid request'],
    });
  });

  it('maps known domain errors to controlled public messages', () => {
    const mapping = mapper.map(new UserNotFoundError());

    expect(mapping).toEqual({
      response: {
        statusCode: HttpStatus.NOT_FOUND,
        code: 'RESOURCE_NOT_FOUND',
        error: 'Not Found',
        messages: ['User not found'],
      },
      shouldLog: false,
    });
  });

  it('maps token validation failures to a generic 401 response', () => {
    const mapping = mapper.map(new DecodeTokenError(new Error('invalid signature')));

    expect(mapping.response).toEqual({
      statusCode: HttpStatus.UNAUTHORIZED,
      code: 'INVALID_CREDENTIALS',
      error: 'Unauthorized',
      messages: ['invalid credentials'],
    });
    expect(JSON.stringify(mapping.response)).not.toContain('invalid signature');
  });

  it('keeps the technical code stable when the localized message changes', () => {
    const spanishMapper = new ExceptionResponseMapper(createI18nStub('es'));
    const mapping = spanishMapper.map(new UserNotFoundError());

    expect(mapping.response.code).toBe('RESOURCE_NOT_FOUND');
    expect(mapping.response.messages).toEqual(['Usuario no encontrado']);
  });

  it('maps persistence conflicts without exposing their cause', () => {
    const mapping = mapper.map(
      new DatabaseEntityConflictError('internal unique constraint details', new Error('secret')),
    );

    expect(mapping.response).toEqual({
      statusCode: HttpStatus.CONFLICT,
      code: 'CONFLICT',
      error: 'Conflict',
      messages: ['A record with the same unique identifier already exists.'],
    });
    expect(JSON.stringify(mapping.response)).not.toContain('secret');
  });

  it('maps Prisma conflicts in infrastructure before HTTP normalization', () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('sensitive prisma details', {
      code: 'P2002',
      clientVersion: '7.2.0',
    });
    const mapping = mapper.map(prismaError);

    expect(mapping.response.statusCode).toBe(HttpStatus.CONFLICT);
    expect(JSON.stringify(mapping.response)).not.toContain('sensitive prisma details');
  });

  it('maps unknown Prisma failures to a safe internal response', () => {
    const prismaError = new Prisma.PrismaClientKnownRequestError('sensitive prisma details', {
      code: 'P9999',
      clientVersion: '7.2.0',
    });
    const mapping = mapper.map(prismaError);

    expect(mapping.response.statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(mapping.shouldLog).toBe(true);
    expect(JSON.stringify(mapping.response)).not.toContain('sensitive prisma details');
  });

  it('uses a safe logged fallback for unexpected Error values', () => {
    const mapping = mapper.map(new Error('password=should-not-leak'));

    expect(mapping).toEqual({
      response: {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_ERROR',
        error: 'Internal Server Error',
        messages: ['The service is temporarily unavailable.'],
      },
      shouldLog: true,
    });
    expect(JSON.stringify(mapping.response)).not.toContain('password');
  });

  it('handles thrown non-Error values with the same safe fallback', () => {
    const mapping = mapper.map('connectionString=should-not-leak');

    expect(mapping.response.statusCode).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(JSON.stringify(mapping.response)).not.toContain('connectionString');
  });
});
