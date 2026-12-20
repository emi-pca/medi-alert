// Copyright (c) 2026, MediAlert

import { RoleSeeder } from './role/role.seeder';
import { InsuranceProviderSeeder } from './insurance-provider/insurance-provider.seeder';
import { CompanySeeder } from './company/company.seeder';
import { Database } from '../database';
import { DemoSeeder } from './demo/demo.seeder';
import { SeederDatabase } from './base.seeder';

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
    await database.withTransaction(async (tx) => {
      await this.prepareReferenceSeeds(tx);
    });
  }

  /**
   * Runs reference and demo seeds atomically. Demo execution is intentionally
   * separate from the default reference-only seed command.
   */
  static async prepareDemo(database: Database) {
    await database.withTransaction(async (tx) => {
      await this.prepareReferenceSeeds(tx);
      await new DemoSeeder(tx).prepare();
    });
  }

  private static async prepareReferenceSeeds(database: SeederDatabase) {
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
    await database.withTransaction(async (tx) => {
      await new CompanySeeder(tx).revert();
      await new InsuranceProviderSeeder(tx).revert();
      await new RoleSeeder(tx).revert();
    });
  }
}
