// Copyright (c) 2026, Emily Machuca

import type { Address } from '@integrations/database';

/**
 * Data Transfer Object representing an address response with
 * null values normalized to empty strings.
 */
export class AddressResponseDto {
  /**
   * Unique identifier of the address.
   */
  readonly id: string;

  /**
   * Primary address line (street, number, etc.).
   */
  readonly addressLine: string;

  /**
   * Optional secondary address line (apartment, suite, etc.).
   */
  readonly addressLine2?: string;

  /**
   * City name.
   */
  readonly city: string;

  /**
   * ISO country code (e.g., US, MX).
   */
  readonly countryCode: string;

  /**
   * Country name.
   */
  readonly countryName: string;

  /**
   * Postal or ZIP code.
   */
  readonly postalCode?: string;

  /**
   * Province/state code.
   */
  readonly provinceCode: string;

  /**
   * Province/state name.
   */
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
