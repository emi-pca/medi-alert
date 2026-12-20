// Copyright (c) 2026, MediAlert

import { Controller } from '@nestjs/common';

/**
 * HTTP controller responsible for handling user-related requests.
 *
 * This controller acts as the transport-layer entry point for authentication
 * operations and delegates all business logic to the
 * {@link UserService}.
 */
@Controller({ path: 'patients', version: '1' })
export class PatientController {
  // MARK: - Constructor

  /**
   * Creates a new {@link UserController}.
   *
   * @param userService - Application service responsible for
   * orchestrating user-related operations such as lookup and updates.
   */
  // constructor(private readonly userService: UserService) { }

  // MARK: - Instance methods
}
