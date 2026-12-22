// Copyright (c) 2026, MediAlert

import { IsDefined, IsEnum } from 'class-validator';
import { UserStatus } from '@integrations/database';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object representing the parameters required to
 * update a user's status.
 */
export class UpdateUserStatusDto {
  /**
   * The new status to apply to the user.
   */
  @ApiProperty({ enum: UserStatus, example: UserStatus.ACTIVE })
  @IsDefined({ message: 'Status is required.' })
  @IsEnum(UserStatus, { message: 'Status must be a valid user status.' })
  status: UserStatus;
}
