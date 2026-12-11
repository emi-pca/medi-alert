// Copyright (c) 2026, Emily Machuca

import { Database } from '../../database';
import { RoleType } from '@prisma/client';
import { BaseSeeder } from '../base.seeder';

/**
 * Seeder to populate the `RoleSeeder` table with initial data.
 */
export class RoleSeeder implements BaseSeeder {
  // MARK: - Constructor

  /**
   * Creates a new {@link RoleSeederSeeder} instance.
   *
   * @param database - The {@link Database} service injected by NestJS.
   *   This provides access to the PrismaClient instance, allowing the seeder
   *   to perform database operations such as inserting, updating, or deleting
   *   data. It also enables participation in transactions via
   *   {@link Database.withTransaction}.
   */
  constructor(private readonly database: Database) {}

  // MARK: - AsyncMigration

  /**
   * Inserts the roles into the database.
   * Uses `createMany` with `skipDuplicates` to ensure idempotency.
   */
  async prepare(): Promise<void> {
    const roles = [
      { type: RoleType.ADMIN },
      { type: RoleType.PATIENT },
      { type: RoleType.PARAMEDIC },
      { type: RoleType.DRIVER },
    ];

    await this.database.role.createMany({
      data: roles,
      skipDuplicates: true,
    });
  }

  /**
   * Reverts the seeding by deleting all records in RoleSeeder.
   */
  async revert(): Promise<void> {
    await this.database.role.deleteMany({});
  }
}
