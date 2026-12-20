import type { Database } from '../../database';
import { SeederMigration } from '../seeder.migration';
import { demoFixtures, DEMO_COMPANY_NAME, DEMO_INSURANCE_PROVIDER_NIT } from './demo-fixtures';
import { DemoSeeder } from './demo.seeder';

type Row = Record<string, unknown>;
type Delegate = {
  findFirst: jest.Mock<Promise<Row | null>, [{ where: Row }]>;
  findUnique: jest.Mock<Promise<Row | null>, [{ where: Row }]>;
  create: jest.Mock<Promise<Row>, [{ data: Row }]>;
  update: jest.Mock<Promise<Row>, [{ where: Row; data: Row }]>;
};

function createDelegate(rows: Row[]): Delegate {
  return {
    findFirst: jest.fn(({ where }: { where: Row }) =>
      Promise.resolve(
        rows.find((row) => Object.entries(where).every(([key, value]) => row[key] === value)) ??
          null,
      ),
    ),
    findUnique: jest.fn(({ where }: { where: Row }) =>
      Promise.resolve(
        rows.find((row) => Object.entries(where).every(([key, value]) => row[key] === value)) ??
          null,
      ),
    ),
    create: jest.fn(({ data }: { data: Row }) => {
      const created = { ...data };
      rows.push(created);
      return Promise.resolve(created);
    }),
    update: jest.fn(({ where, data }: { where: Row; data: Row }) => {
      const row = rows.find((candidate) =>
        Object.entries(where).every(([key, value]) => candidate[key] === value),
      );
      if (!row) throw new Error('Expected row was not found.');
      Object.assign(row, data);
      return Promise.resolve(row);
    }),
  };
}

function createFakeDatabase(overrides: { users?: Row[] } = {}) {
  const rows = {
    roles: [
      { id: 'role-patient', type: 'PATIENT' },
      { id: 'role-paramedic', type: 'PARAMEDIC' },
      { id: 'role-driver', type: 'DRIVER' },
    ],
    insuranceProviders: [{ id: 'provider-sura', nit: DEMO_INSURANCE_PROVIDER_NIT }],
    companies: [{ id: 'company-sura', name: DEMO_COMPANY_NAME }],
    users: overrides.users ?? [],
    patients: [],
    addresses: [],
    medicalHistories: [],
    paramedics: [],
    drivers: [],
    vehicles: [],
    ambulances: [],
    emergencies: [],
    notifications: [],
  };

  const database = {
    role: createDelegate(rows.roles),
    insuranceProvider: createDelegate(rows.insuranceProviders),
    company: createDelegate(rows.companies),
    user: createDelegate(rows.users),
    patient: createDelegate(rows.patients),
    address: createDelegate(rows.addresses),
    medicalHistory: createDelegate(rows.medicalHistories),
    paramedic: createDelegate(rows.paramedics),
    driver: createDelegate(rows.drivers),
    vehicle: createDelegate(rows.vehicles),
    ambulance: createDelegate(rows.ambulances),
    emergency: createDelegate(rows.emergencies),
    notification: createDelegate(rows.notifications),
    rows,
  };

  return database as unknown as Database & { rows: typeof rows };
}

describe('DemoSeeder', () => {
  it('creates the deterministic dataset and is idempotent on repeat execution', async () => {
    const database = createFakeDatabase();
    const seeder = new DemoSeeder(database);

    await seeder.prepare();
    const firstCounts = Object.fromEntries(
      Object.entries(database.rows).map(([key, value]) => [key, value.length]),
    );

    await seeder.prepare();
    const secondCounts = Object.fromEntries(
      Object.entries(database.rows).map(([key, value]) => [key, value.length]),
    );

    expect(secondCounts).toEqual(firstCounts);
    expect(database.rows.users.map((user) => user.id)).toEqual([
      demoFixtures.patientUser.id,
      demoFixtures.paramedicUser.id,
      demoFixtures.driverUser.id,
    ]);
    expect(database.rows.ambulances).toHaveLength(1);
    expect(database.rows.notifications).toHaveLength(1);
  });

  it('rejects a collision with an unrelated user and creates no demo users', async () => {
    const database = createFakeDatabase({
      users: [
        {
          id: 'unrelated-user',
          email: demoFixtures.patientUser.email,
          phone: '+57000000999',
          roleId: 'role-patient',
        },
      ],
    });

    await expect(new DemoSeeder(database).prepare()).rejects.toThrow(/collision/);
    expect(database.rows.users).toHaveLength(1);
  });
});

describe('SeederMigration demo transaction boundary', () => {
  it('delegates demo execution to one database transaction', async () => {
    const withTransaction = jest.fn().mockRejectedValue(new Error('synthetic rollback'));
    const database = { withTransaction } as unknown as Database;

    await expect(SeederMigration.prepareDemo(database)).rejects.toThrow('synthetic rollback');
    expect(withTransaction).toHaveBeenCalledTimes(1);
  });
});
