// Copyright (c) 2026, Emily Machuca

import { Database } from '../../database';
import { BaseSeeder } from '../base.seeder';

/**
 * Seeder to populate the `insurance_provider` table with initial data.
 */
export class InsuranceProviderSeeder implements BaseSeeder {
  // MARK: - Constructor

  constructor(private readonly database: Database) {}

  // MARK: - AsyncMigration

  /**
   * Inserts insurance providers into the database.
   * Uses createMany with skipDuplicates to ensure idempotency.
   */
  async prepare(): Promise<void> {
    const providers = [
      {
        name: 'Sura',
        nit: '900000001-1',
        phone: '+57 601 555 0101',
      },
      {
        name: 'Sanitas',
        nit: '900000002-2',
        phone: '+57 601 555 0202',
      },
    ];

    await this.database.insuranceProvider.createMany({
      data: providers,
      skipDuplicates: true,
    });
  }

  /**
   * Reverts the seeding by deleting all records in insurance_provider.
   */
  async revert(): Promise<void> {
    await this.database.insuranceProvider.deleteMany({});
  }
}
