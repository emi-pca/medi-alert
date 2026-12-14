// Copyright (c) 2026, Emily Machuca

import { Prisma } from '@prisma/client';
import {
  DatabaseEntityConflictError,
  DatabaseInternalError,
  DatabaseInvalidQueryError,
  DatabaseMissingRequiredValueError,
} from './error/database-error';

/**
 * Translates Prisma failures into persistence-layer errors.
 *
 * This mapper deliberately has no HTTP knowledge. The global HTTP filter is
 * responsible for turning the returned database error into the public API
 * contract.
 *
 * @param exception - The value caught at the persistence boundary.
 * @returns A classified database error, or null for non-Prisma failures.
 */
export function mapPrismaException(exception: unknown): Error | null {
  if (exception instanceof Prisma.PrismaClientValidationError) {
    return new DatabaseMissingRequiredValueError(
      'A required field is missing or contains a null value.',
      exception,
    );
  }

  if (exception instanceof Prisma.PrismaClientKnownRequestError) {
    if (exception.code === 'P2002') {
      return new DatabaseEntityConflictError(
        'A record with the same unique identifier already exists.',
        exception,
      );
    }

    if (exception.code === 'P2009') {
      return new DatabaseInvalidQueryError(
        'The database query is invalid or malformed.',
        exception,
      );
    }

    if (exception.code === 'P2011' || exception.code === 'P2012') {
      return new DatabaseMissingRequiredValueError(
        'A required field is missing or contains a null value.',
        exception,
      );
    }

    return new DatabaseInternalError('An unexpected database error occurred.', exception);
  }

  if (
    exception instanceof Prisma.PrismaClientUnknownRequestError ||
    exception instanceof Prisma.PrismaClientInitializationError ||
    exception instanceof Prisma.PrismaClientRustPanicError
  ) {
    return new DatabaseInternalError('An unexpected database error occurred.', exception);
  }

  return null;
}
