// Copyright (c) 2026, MediAlert

import { IsDefined, IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object representing the parameters required to
 * check whether a phone number is registered.
 */
export class IsPhoneRegisteredDto {
  /**
   * The phone number to validate.
   */
  @ApiProperty({ example: '+573001234567' })
  @IsDefined({ message: 'Phone number is required.' })
  @IsString({ message: 'Phone must be a string.' })
  @IsNotEmpty({ message: 'Phone number cannot be empty.' })
  @Matches(/\S/, { message: 'Phone number cannot contain only whitespace.' })
  phone: string;
}
