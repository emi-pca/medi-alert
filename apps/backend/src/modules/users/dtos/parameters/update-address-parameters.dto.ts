// Copyright (c) 2026, MediAlert

import { IsDefined, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Data Transfer Object representing the parameters required to
 * update a user's address.
 */
export class UpdateAddressParametersDto {
  /**
   * Primary address line (street, number, etc.).
   */
  @ApiProperty({ example: '123 Main Street' })
  @IsDefined({ message: 'Address line is required.' })
  @IsString({ message: 'Address line must be a string.' })
  @IsNotEmpty({ message: 'Address line cannot be empty.' })
  @Matches(/\S/, { message: 'Address line cannot contain only whitespace.' })
  addressLine: string;

  /**
   * Optional secondary address line (apartment, suite, etc.).
   */
  @ApiPropertyOptional({ example: 'Apartment 4B' })
  @IsOptional()
  @IsString({ message: 'Address line 2 must be a string.' })
  @IsNotEmpty({ message: 'Address line 2 cannot be empty.' })
  @Matches(/\S/, { message: 'Address line 2 cannot contain only whitespace.' })
  addressLine2?: string;

  /**
   * City name.
   */
  @ApiProperty({ example: 'Bogota' })
  @IsDefined({ message: 'City is required.' })
  @IsString({ message: 'City must be a string.' })
  @IsNotEmpty({ message: 'City cannot be empty.' })
  @Matches(/\S/, { message: 'City cannot contain only whitespace.' })
  city: string;

  /**
   * ISO country code (e.g., US, MX).
   */
  @ApiProperty({ example: 'CO' })
  @IsDefined({ message: 'Country code is required.' })
  @IsString({ message: 'Country code must be a string.' })
  @IsNotEmpty({ message: 'Country code cannot be empty.' })
  @Matches(/\S/, { message: 'Country code cannot contain only whitespace.' })
  countryCode: string;

  /**
   * Country name.
   */
  @ApiProperty({ example: 'Colombia' })
  @IsDefined({ message: 'Country name is required.' })
  @IsString({ message: 'Country name must be a string.' })
  @IsNotEmpty({ message: 'Country name cannot be empty.' })
  @Matches(/\S/, { message: 'Country name cannot contain only whitespace.' })
  countryName: string;

  /**
   * Postal or ZIP code.
   */
  @ApiPropertyOptional({ example: '110111' })
  @IsOptional()
  @IsString({ message: 'Postal code must be a string.' })
  @IsNotEmpty({ message: 'Postal code cannot be empty.' })
  @Matches(/\S/, { message: 'Postal code cannot contain only whitespace.' })
  postalCode?: string;

  /**
   * Province/state code.
   */
  @ApiProperty({ example: 'CUN' })
  @IsDefined({ message: 'Providence code is required.' })
  @IsString({ message: 'Province code must be a string.' })
  @IsNotEmpty({ message: 'Province code cannot be empty.' })
  @Matches(/\S/, { message: 'Province code cannot contain only whitespace.' })
  provinceCode: string;

  /**
   * Province/state name.
   */
  @ApiProperty({ example: 'Cundinamarca' })
  @IsDefined({ message: 'Providence name is required.' })
  @IsString({ message: 'Province name must be a string.' })
  @IsNotEmpty({ message: 'Province name cannot be empty.' })
  @Matches(/\S/, { message: 'Province name cannot contain only whitespace.' })
  provinceName: string;
}
