// Copyright (c) 2026, Emily Machuca

import { RoleSeeder } from './role/role.seeder';
import { InsuranceProviderSeeder } from './insurance-provider/insurance-provider.seeder';
import { CompanySeeder } from './company/company.seeder';
import { Database } from '../database';

/**
 * SeederMigration orchestrates the execution of all individual database seeders.
 *
 * This class ensures that:
 * 1. Seeders are executed in the correct order (important for tables with foreign key dependencies)
 * 2. Seeders can be reverted in reverse order if needed
 *
 * Usage:
 * ```
 * await SeederMigration.run();   // Seed all tables
 * await SeederMigration.revert(); // Revert seeded data
 * ```
 */
export class SeederMigration {
  // MARK: - Migration

  /**
   * Executes all registered seeders.
   *
   * @param database - The Database instance to use for seeding
   */
  static async prepare(database: Database) {
    await new RoleSeeder(database).prepare();
    await new InsuranceProviderSeeder(database).prepare();
    await new CompanySeeder(database).prepare();
  }

  /**
   * Reverts all seeders in reverse order.
   *
   * @param database - The Database instance to use for reverting
   */
  static async revert(database: Database) {
    await new CompanySeeder(database).revert();
    await new InsuranceProviderSeeder(database).revert();
    await new RoleSeeder(database).revert();
  }
}
