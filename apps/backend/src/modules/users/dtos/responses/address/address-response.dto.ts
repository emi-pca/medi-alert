// Copyright (c) 2026, MediAlert

import type { Address } from '@integrations/database';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object representing an address response with
 * null values normalized to empty strings.
 */
export class AddressResponseDto {
  /**
   * Unique identifier of the address.
   */
  @ApiProperty({ example: 'address-uuid' })
  readonly id: string;

  /**
   * Primary address line (street, number, etc.).
   */
  @ApiProperty({ example: '123 Main Street' })
  readonly addressLine: string;

  /**
   * Optional secondary address line (apartment, suite, etc.).
   */
  @ApiProperty({ example: 'Apartment 4B', required: false })
  readonly addressLine2?: string;

  /**
   * City name.
   */
  @ApiProperty({ example: 'Bogota' })
  readonly city: string;

  /**
   * ISO country code (e.g., US, MX).
   */
  @ApiProperty({ example: 'CO' })
  readonly countryCode: string;

  /**
   * Country name.
   */
  @ApiProperty({ example: 'Colombia' })
  readonly countryName: string;

  /**
   * Postal or ZIP code.
   */
  @ApiProperty({ example: '110111', required: false })
  readonly postalCode?: string;

  /**
   * Province/state code.
   */
  @ApiProperty({ example: 'CUN' })
  readonly provinceCode: string;

  /**
   * Province/state name.
   */
  @ApiProperty({ example: 'Cundinamarca' })
  readonly provinceName: string;

  /**
   * Creates a {@link AddressResponseDto} from a domain address entity.
   */
  static from(address: Address): AddressResponseDto {
    return {
      id: address.id,
      addressLine: address.addressLine ?? '',
      addressLine2: address.addressLine2 ?? '',
      city: address.city ?? '',
      countryCode: address.countryCode ?? '',
      countryName: address.countryName ?? '',
      postalCode: address.postalCode ?? '',
      provinceCode: address.provinceCode ?? '',
      provinceName: address.provinceName ?? '',
    };
  }
}
