// Copyright (c) 2026, Emily Machuca

import { Database } from '../../database';
import { BaseSeeder } from '../base.seeder';

type CompanySeed = {
  name: string;
  phone?: string;
  city?: string;
  insuranceProviderName?: string;
};

/**
 * Seeder to populate the `company` table with initial data.
 */
export class CompanySeeder implements BaseSeeder {
  // MARK: - Constructor

  constructor(private readonly database: Database) {}

  // MARK: - AsyncMigration

  /**
   * Inserts companies into the database.
   */
  async prepare(): Promise<void> {
    const companies: CompanySeed[] = [
      {
        name: 'Ambulancias Sura Norte',
        phone: '+57 601 555 1101',
        city: 'Bogotá',
        insuranceProviderName: 'Sura',
      },
      {
        name: 'Ambulancias Sanitas Centro',
        phone: '+57 601 555 2202',
        city: 'Medellín',
        insuranceProviderName: 'Sanitas',
      },
      {
        name: 'Rescate Urbano Independiente',
        phone: '+57 601 555 3303',
        city: 'Cali',
      },
    ];

    const providers = await this.database.insuranceProvider.findMany({
      where: {
        name: {
          in: companies
            .map((company) => company.insuranceProviderName)
            .filter((name): name is string => Boolean(name)),
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    const providerByName = new Map(providers.map((provider) => [provider.name, provider.id]));

    for (const company of companies) {
      const existing = await this.database.company.findFirst({
        where: {
          name: company.name,
        },
        select: {
          id: true,
        },
      });

      if (existing) {
        continue;
      }

      await this.database.company.create({
        data: {
          name: company.name,
          phone: company.phone,
          city: company.city,
          insuranceProviderId: company.insuranceProviderName
            ? (providerByName.get(company.insuranceProviderName) ?? null)
            : null,
        },
      });
    }
  }

  /**
   * Reverts the seeding by deleting all records in company.
   */
  async revert(): Promise<void> {
    await this.database.company.deleteMany({});
  }
}
