// Copyright (c) 2026, MediAlert

import { RoleType, type User } from '@integrations/database';
import { Body, Controller, Get, HttpCode, Patch, Put, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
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
import { ApiErrorResponses } from '../../../openapi/openapi';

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
@ApiTags('Users')
@ApiBearerAuth('access-token')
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
  @ApiOperation({
    summary: 'Get the authenticated user',
    description: [
      'Identity, role, and account state are resolved from PostgreSQL for the ',
      'authenticated access token. Do not send an ID token.',
    ].join(''),
  })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiErrorResponses(401, 403, 500)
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
  @ApiOperation({
    summary: 'Check phone registration',
    description: [
      'All authenticated roles may call this endpoint. The response can reveal ',
      'account existence; Mobile should use it only where the product flow ',
      'requires it.',
    ].join(''),
  })
  @ApiBody({ type: IsPhoneRegisteredDto })
  @ApiResponse({ status: 200, schema: { example: { message: 'Phone is registered.' } } })
  @ApiErrorResponses(400, 401, 403, 500)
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
  @ApiOperation({
    summary: 'Update the authenticated user profile',
    description: [
      'Updates only allowed profile fields. Roles, status, Cognito identity, ',
      'credentials, and other privileged fields are not accepted.',
    ].join(''),
  })
  @ApiBody({ type: UpdateUserParametersDto })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiErrorResponses(400, 401, 403, 500)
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
  @ApiOperation({
    summary: 'Update a user status',
    description: [
      'ADMIN role only. The current implementation applies the operation to the ',
      'authenticated administrator identity as defined by the existing controller ',
      'contract.',
    ].join(''),
  })
  @ApiBody({ type: UpdateUserStatusDto })
  @ApiResponse({ status: 200, type: UserResponseDto })
  @ApiErrorResponses(400, 401, 403, 500)
  async updateStatus(
    @Req() req: AuthenticatedRequest,
    @Body() body: UpdateUserStatusDto,
  ): Promise<UserResponseDto> {
    const user = req.user;

    const userUpdated = await this.userService.updateStatus(user.id, body.status);

    return UserResponseDto.from(userUpdated);
  }
}
