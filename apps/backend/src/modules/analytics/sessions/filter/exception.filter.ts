// Copyright (c) 2026, Emily Machuca

import { I18nService } from '@modules/i18n/i18n.service';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  InternalServerErrorException,
} from '@nestjs/common';

@Catch()
export class SessionExceptionFilter implements ExceptionFilter {
  // MARK: - Constructor

  /**
   * Creates a new instance of the class.
   *
   * @param i18n - The internationalization service used to resolve
   * localized, user-facing messages in a consistent and
   * domain-aware manner.
   */
  constructor(private readonly i18n: I18nService) {}

  // MARK: - ExceptionFilter

  catch(exception: unknown, host: ArgumentsHost) {
    void host;
    throw new InternalServerErrorException(this.i18n.common.serviceUnavailable(), {
      cause: exception,
    });
  }
}
