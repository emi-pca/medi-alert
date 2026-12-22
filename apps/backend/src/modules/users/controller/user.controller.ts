// Copyright (c) 2026, MediAlert

import { RoleType, type User } from '@integrations/database';
import { Body, Controller, Get, HttpCode, Patch, Put, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { UserService } from '../service/user.service';
import { AuthenticatorGuard } from '../guards/authenticator.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators';
import {
  IsPhoneRegisteredDto,
  UpdateUserParametersDto,
  UpdateUserStatusDto,
} from '../dtos/parameters';
import { UserResponseDto } from '../dtos/responses/user/user-response.dto';

type AuthenticatedRequest = Request & { user: User };

/**
 * HTTP controller responsible for handling user-related requests.
 *
 * This controller acts as the transport-layer entry point for authentication
 * operations and delegates all business logic to the
 * {@link UserService}.
 */
@Controller({ path: 'users', version: '1' })
@UseGuards(AuthenticatorGuard, RolesGuard)
export class UserController {
  // MARK: - Constructor

  /**
   * Creates a new {@link UserController}.
   *
   * @param userService - Application service responsible for
   * orchestrating user-related operations such as lookup and updates.
   */
  constructor(private readonly userService: UserService) {}

  // MARK: - Instance methods

  /**
   * Retrieves a user by email address.
   *
   * @param email - The email address to look up.
   * @returns The matching user entity.
   *
   * @throws HttpException when the user cannot be found or
   * the request cannot be processed.
   */
  @Roles(RoleType.PATIENT, RoleType.PARAMEDIC, RoleType.DRIVER, RoleType.ADMIN)
  @HttpCode(200)
  @Get('me')
  async findByEmail(@Req() req: AuthenticatedRequest): Promise<UserResponseDto> {
    const user = req.user;

    await this.userService.findByEmail(user.email);

    return UserResponseDto.from(user);
  }

  /**
   * Checks whether a phone number is already registered.
   *
   * @param phone - The phone number to validate.
   * @returns A status object indicating whether the phone is registered.
   */
  @Roles(RoleType.PATIENT, RoleType.PARAMEDIC, RoleType.DRIVER, RoleType.ADMIN)
  @HttpCode(200)
  @Get('phone/registered')
  async isPhoneRegistered(@Body() body: IsPhoneRegisteredDto): Promise<{ message: string }> {
    return await this.userService.isPhoneRegistered(body.phone);
  }

  /**
   * Updates a user's profile fields.
   *
   * @param id - The unique identifier of the user.
   * @param body - The profile fields to update.
   * @returns The updated user entity.
   */
  @Roles(RoleType.PATIENT, RoleType.PARAMEDIC, RoleType.DRIVER, RoleType.ADMIN)
  @HttpCode(200)
  @Put('me')
  async update(
    @Req() req: AuthenticatedRequest,
    @Body() body: UpdateUserParametersDto,
  ): Promise<UserResponseDto> {
    const user = req.user;

    const userUpdated = await this.userService.update(user.id, body);

    return UserResponseDto.from(userUpdated);
  }

  /**
   * Updates the status of a user account.
   *
   * @param id - The unique identifier of the user.
   * @param body - The new status payload.
   * @returns The updated user entity.
   */
  @Roles(RoleType.ADMIN)
  @HttpCode(200)
  @Patch('status')
  async updateStatus(
    @Req() req: AuthenticatedRequest,
    @Body() body: UpdateUserStatusDto,
  ): Promise<UserResponseDto> {
    const user = req.user;

    const userUpdated = await this.userService.updateStatus(user.id, body.status);

    return UserResponseDto.from(userUpdated);
  }
}
