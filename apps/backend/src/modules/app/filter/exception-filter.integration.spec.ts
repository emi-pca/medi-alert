// Copyright (c) 2026, MediAlert

import { APP_FILTER } from '@nestjs/core';
import type { Server } from 'node:http';
import {
  Body,
  CanActivate,
  Controller,
  Get,
  INestApplication,
  HttpException,
  HttpCode,
  HttpStatus,
  Injectable,
  Logger,
  Post,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
  UnauthorizedException,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { IsEmail } from 'class-validator';
import request from 'supertest';
import { I18nService } from '@modules/i18n/i18n.service';
import { AppExceptionFilter } from './exception.filter';
import { ExceptionResponseMapper } from './exception-response.mapper';

/** Request body used to exercise the production ValidationPipe path. */
class ExceptionProbeDto {
  /** An email value intentionally rejected by the validation pipe when invalid. */
  @IsEmail()
  email!: string;
}

/** Guard that raises a framework exception through the global filter boundary. */
@Injectable()
class RejectingGuard implements CanActivate {
  /** Rejects the request with a standard unauthorized exception. */
  canActivate(): boolean {
    throw new UnauthorizedException('guard rejection');
  }
}

/** Controller exposing isolated routes for global exception integration tests. */
@Controller('exception-probe')
class ExceptionProbeController {
  /** Throws a controlled HTTP error with multiple messages. */
  @Get('http')
  httpError(): never {
    throw new BadRequestException(['first message', 'second message']);
  }

  @Get('forbidden')
  forbiddenError(): never {
    throw new ForbiddenException();
  }

  @Get('not-found')
  notFoundError(): never {
    throw new NotFoundException();
  }

  @Get('conflict')
  conflictError(): never {
    throw new ConflictException();
  }

  @Get('unprocessable')
  unprocessableError(): never {
    throw new UnprocessableEntityException();
  }

  @Get('rate-limited')
  rateLimitedError(): never {
    throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
  }

  @Post('no-content')
  @HttpCode(HttpStatus.NO_CONTENT)
  noContent(): void {
    return undefined;
  }

  /** Throws an unexpected error containing a value that must not be exposed. */
  @Get('unexpected')
  unexpectedError(): never {
    throw new Error('password=must-not-be-exposed');
  }

  /** Exercises the global validation pipe and its normalized error response. */
  @Post('validation')
  validationError(@Body() body: ExceptionProbeDto): never {
    void body;
    throw new Error('unreachable');
  }

  /** Exercises a guard failure before controller execution. */
  @Get('guard')
  @UseGuards(RejectingGuard)
  guardError(): never {
    throw new Error('unreachable');
  }
}

describe('AppExceptionFilter integration', () => {
  let app: INestApplication;
  let server: Server;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ExceptionProbeController],
      providers: [
        RejectingGuard,
        ExceptionResponseMapper,
        {
          provide: I18nService,
          useValue: {
            authentication: {},
            common: {
              validationError: () => 'The request could not be processed.',
              unauthenticated: () => 'Authentication is required to access this resource.',
              forbidden: () => 'You do not have permission to perform this operation.',
              resourceNotFound: () => 'The requested resource was not found.',
              conflict: () => 'The request conflicts with the current resource state.',
              unprocessableEntity: () => 'The request is valid but cannot be processed.',
              rateLimited: () => 'Too many requests. Please try again later.',
              serviceUnavailable: () => 'The service is temporarily unavailable.',
            },
            user: {},
            workspaces: {},
          },
        },
        {
          provide: APP_FILTER,
          useClass: AppExceptionFilter,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
    server = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await app.close();
  });

  it('uses APP_FILTER for unexpected controller errors', async () => {
    await request(server)
      .get('/exception-probe/unexpected')
      .expect(500)
      .expect({
        statusCode: 500,
        code: 'INTERNAL_ERROR',
        error: 'Internal Server Error',
        messages: ['The service is temporarily unavailable.'],
      });
  });

  it('preserves the public HTTP response contract for multiple messages', async () => {
    await request(server)
      .get('/exception-probe/http')
      .expect(400)
      .expect({
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        error: 'Bad Request',
        messages: ['first message', 'second message'],
      });
  });

  it('logs unexpected failures once without serializing their contents', async () => {
    const loggerError = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    await request(server)
      .get('/exception-probe/unexpected')
      .expect(500)
      .expect((response) => {
        const body = response.body as unknown as Record<string, unknown>;
        expect(JSON.stringify(body)).not.toContain('password');
      });

    expect(loggerError).toHaveBeenCalledTimes(1);
    expect(loggerError.mock.calls[0]?.[0]).toBe('Unhandled exception category: Error');
    loggerError.mockRestore();
  });

  it('normalizes validation errors through the global filter', async () => {
    await request(server)
      .post('/exception-probe/validation')
      .send({ email: 'invalid' })
      .expect(400)
      .expect((response) => {
        const body = response.body as unknown as {
          statusCode: number;
          code: string;
          error: string;
          messages: string[];
        };
        expect(body.statusCode).toBe(400);
        expect(body.code).toBe('VALIDATION_ERROR');
        expect(body.error).toBe('Bad Request');
        expect(body.messages).toEqual(['email must be an email']);
      });
  });

  it('normalizes guard failures without running the controller', async () => {
    await request(server)
      .get('/exception-probe/guard')
      .expect(401)
      .expect('WWW-Authenticate', 'Bearer')
      .expect({
        statusCode: 401,
        code: 'UNAUTHENTICATED',
        error: 'Unauthorized',
        messages: ['guard rejection'],
      });
  });

  it('preserves successful 204 responses without an error body', async () => {
    await request(server).post('/exception-probe/no-content').expect(204).expect('');
  });

  it.each([
    ['/exception-probe/forbidden', 403, 'FORBIDDEN'],
    ['/exception-probe/not-found', 404, 'RESOURCE_NOT_FOUND'],
    ['/exception-probe/conflict', 409, 'CONFLICT'],
    ['/exception-probe/unprocessable', 422, 'UNPROCESSABLE_ENTITY'],
    ['/exception-probe/rate-limited', 429, 'RATE_LIMITED'],
  ])('returns %s with stable code %s', async (path, status, code) => {
    await request(server)
      .get(path)
      .expect(status)
      .expect((response) => {
        const body = response.body as {
          statusCode: number;
          code: string;
          messages: string[];
        };
        expect(body.statusCode).toBe(status);
        expect(body.code).toBe(code);
        expect(body.messages).toHaveLength(1);
      });
  });
});
