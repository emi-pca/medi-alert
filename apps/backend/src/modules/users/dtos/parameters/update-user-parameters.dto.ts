// Copyright (c) 2026, MediAlert

import {
  IsDefined,
  IsNotEmpty,
  IsPhoneNumber,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
  IsNotEmptyObject,
} from 'class-validator';
import { UpdateAddressParametersDto } from './index';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Data Transfer Object representing the parameters required to
 * update a user's profile.
 */
export class UpdateUserParametersDto {
  /**
   * The user's address details.
   */
  @ApiPropertyOptional({ type: () => UpdateAddressParametersDto })
  @IsOptional()
  @IsNotEmptyObject()
  @ValidateNested()
  @Type(() => UpdateAddressParametersDto)
  address?: UpdateAddressParametersDto;

  /**
   * The user's given first name.
   */
  @ApiProperty({ example: 'Marcos' })
  @IsDefined({ message: 'First name is required.' })
  @IsString({ message: 'First name must be a string.' })
  @IsNotEmpty({ message: 'First name cannot be empty.' })
  @Matches(/^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*$/u, {
    message: 'First name contains invalid characters.',
  })
  firstName: string;

  /**
   * The user's last name.
   */
  @ApiProperty({ example: 'Patient' })
  @IsDefined({ message: 'Last name is required.' })
  @IsString({ message: 'Last name must be a string.' })
  @IsNotEmpty({ message: 'Last name cannot be empty.' })
  @Matches(/^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*$/u, {
    message: 'Last name contains invalid characters.',
  })
  lastName: string;

  /**
   * The user's phone number.
   */
  @ApiProperty({ example: '+573001234567' })
  @IsDefined({ message: 'Phone is required.' })
  @IsString({ message: 'Phone must be a string.' })
  @IsNotEmpty({ message: 'Phone cannot be empty.' })
  @Matches(/\S/, { message: 'Phone cannot contain only whitespace.' })
  @IsPhoneNumber(undefined, { message: 'Please enter a valid phone number.' })
  phone: string;
}
