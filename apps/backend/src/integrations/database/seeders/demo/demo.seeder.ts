import { SeederDatabase } from '../base.seeder';
import { demoFixtures, DEMO_COMPANY_NAME, DEMO_INSURANCE_PROVIDER_NIT } from './demo-fixtures';
import { hashLocalPassword } from '@integrations/auth/local/local-authenticatable';

type DemoRecord = { id: string };

/**
 * Seeds the current-schema demo dataset without touching unrelated records.
 * MAB-26 entities are intentionally excluded until their migration exists.
 */
export class DemoSeeder {
  constructor(private readonly database: SeederDatabase) {}

  async prepare(): Promise<void> {
    const company = await this.database.company.findFirst({
      where: { name: DEMO_COMPANY_NAME },
    });
    const insuranceProvider = await this.database.insuranceProvider.findUnique({
      where: { nit: DEMO_INSURANCE_PROVIDER_NIT },
    });

    if (!company || !insuranceProvider) {
      throw new Error('Reference seeds are required before demo seeds.');
    }

    const patientRole = await this.database.role.findUnique({
      where: { type: demoFixtures.patientUser.role },
    });
    const paramedicRole = await this.database.role.findUnique({
      where: { type: demoFixtures.paramedicUser.role },
    });
    const driverRole = await this.database.role.findUnique({
      where: { type: demoFixtures.driverUser.role },
    });

    if (!patientRole || !paramedicRole || !driverRole) {
      throw new Error('Reference role seeds are required before demo seeds.');
    }

    const patientUser = await this.ensureUser(demoFixtures.patientUser, patientRole.id);
    const paramedicUser = await this.ensureUser(demoFixtures.paramedicUser, paramedicRole.id);
    const driverUser = await this.ensureUser(demoFixtures.driverUser, driverRole.id);

    const patient = await this.ensureRecord(
      'demo patient',
      demoFixtures.patient.id,
      () => this.database.patient.findUnique({ where: { id: demoFixtures.patient.id } }),
      () => this.database.patient.findUnique({ where: { userId: patientUser.id } }),
      (record) => record.userId === patientUser.id,
      () =>
        this.database.patient.create({
          data: {
            id: demoFixtures.patient.id,
            clinicalHistory: demoFixtures.patient.clinicalHistory,
            allergies: demoFixtures.patient.allergies,
            userId: patientUser.id,
            insuranceProviderId: insuranceProvider.id,
          },
        }),
    );

    await this.ensureRecord(
      'demo patient address',
      demoFixtures.patientAddress.id,
      () => this.database.address.findUnique({ where: { id: demoFixtures.patientAddress.id } }),
      () => this.database.address.findUnique({ where: { userId: patientUser.id } }),
      (record) => record.userId === patientUser.id,
      () =>
        this.database.address.create({
          data: { ...demoFixtures.patientAddress, userId: patientUser.id },
        }),
    );

    await this.ensureRecord(
      'demo medical history',
      demoFixtures.medicalHistory.id,
      () =>
        this.database.medicalHistory.findUnique({ where: { id: demoFixtures.medicalHistory.id } }),
      () => this.database.medicalHistory.findUnique({ where: { patientId: patient.id } }),
      (record) => record.patientId === patient.id,
      () =>
        this.database.medicalHistory.create({
          data: { ...demoFixtures.medicalHistory, patientId: patient.id },
        }),
    );

    const driver = await this.ensureRecord(
      'demo driver',
      demoFixtures.driver.id,
      () => this.database.driver.findUnique({ where: { id: demoFixtures.driver.id } }),
      async () => {
        const byUser = await this.database.driver.findUnique({ where: { userId: driverUser.id } });
        const byLicense = await this.database.driver.findUnique({
          where: { license: demoFixtures.driver.license },
        });
        return byUser ?? byLicense;
      },
      (record) => record.userId === driverUser.id && record.license === demoFixtures.driver.license,
      () =>
        this.database.driver.create({
          data: {
            ...demoFixtures.driver,
            userId: driverUser.id,
            companyId: company.id,
          },
        }),
    );

    const paramedic = await this.ensureRecord(
      'demo paramedic',
      demoFixtures.paramedic.id,
      () => this.database.paramedic.findUnique({ where: { id: demoFixtures.paramedic.id } }),
      async () => {
        const byUser = await this.database.paramedic.findUnique({
          where: { userId: paramedicUser.id },
        });
        const byIdentification = await this.database.paramedic.findUnique({
          where: { identificationNumber: demoFixtures.paramedic.identificationNumber },
        });
        return byUser ?? byIdentification;
      },
      (record) =>
        record.userId === paramedicUser.id &&
        record.identificationNumber === demoFixtures.paramedic.identificationNumber,
      () =>
        this.database.paramedic.create({
          data: {
            ...demoFixtures.paramedic,
            userId: paramedicUser.id,
            companyId: company.id,
          },
        }),
    );

    const vehicle = await this.ensureRecord(
      'demo vehicle',
      demoFixtures.vehicle.id,
      () => this.database.vehicle.findUnique({ where: { id: demoFixtures.vehicle.id } }),
      () => this.database.vehicle.findUnique({ where: { plate: demoFixtures.vehicle.plate } }),
      (record) => record.plate === demoFixtures.vehicle.plate,
      () =>
        this.database.vehicle.create({
          data: {
            ...demoFixtures.vehicle,
            companyId: company.id,
            paramedicId: paramedic.id,
          },
        }),
    );

    const ambulance = await this.ensureRecord(
      'demo ambulance',
      demoFixtures.ambulance.id,
      () => this.database.ambulance.findUnique({ where: { id: demoFixtures.ambulance.id } }),
      () => this.database.ambulance.findUnique({ where: { vehicleId: vehicle.id } }),
      (record) => record.vehicleId === vehicle.id && record.driverId === driver.id,
      () =>
        this.database.ambulance.create({
          data: {
            ...demoFixtures.ambulance,
            driverId: driver.id,
            vehicleId: vehicle.id,
            companyId: company.id,
          },
        }),
    );

    const existingParamedic = await this.database.paramedic.findUnique({
      where: { id: paramedic.id },
    });
    if (!existingParamedic) {
      throw new Error('Demo paramedic was not created or found.');
    }
    if (existingParamedic.ambulanceId && existingParamedic.ambulanceId !== ambulance.id) {
      throw new Error('Demo paramedic ambulance collision detected.');
    }
    if (!existingParamedic.ambulanceId) {
      await this.database.paramedic.update({
        where: { id: paramedic.id },
        data: { ambulanceId: ambulance.id },
      });
    }

    const emergency = await this.ensureRecord(
      'demo emergency',
      demoFixtures.emergency.id,
      () => this.database.emergency.findUnique({ where: { id: demoFixtures.emergency.id } }),
      () => Promise.resolve(null),
      (record) => record.patientId === patient.id,
      () =>
        this.database.emergency.create({
          data: {
            ...demoFixtures.emergency,
            patientId: patient.id,
            companyId: company.id,
          },
        }),
    );

    await this.ensureRecord(
      'demo notification',
      demoFixtures.notification.id,
      () => this.database.notification.findUnique({ where: { id: demoFixtures.notification.id } }),
      () => Promise.resolve(null),
      (record) => record.emergencyId === emergency.id && record.paramedicId === paramedic.id,
      () =>
        this.database.notification.create({
          data: {
            ...demoFixtures.notification,
            emergencyId: emergency.id,
            paramedicId: paramedic.id,
          },
        }),
    );
  }

  private async ensureUser(
    fixture:
      | typeof demoFixtures.patientUser
      | typeof demoFixtures.paramedicUser
      | typeof demoFixtures.driverUser,
    roleId: string,
  ) {
    const byId = await this.database.user.findUnique({ where: { id: fixture.id } });
    const byEmail = await this.database.user.findUnique({ where: { email: fixture.email } });
    const byPhone = await this.database.user.findUnique({ where: { phone: fixture.phone } });

    if (byId) {
      if (byId.email !== fixture.email || byId.phone !== fixture.phone || byId.roleId !== roleId) {
        throw new Error(`Demo user collision detected for ${fixture.email}.`);
      }
      return byId;
    }

    if (byEmail || byPhone) {
      throw new Error(`Demo user unique-key collision detected for ${fixture.email}.`);
    }

    return this.database.user.create({
      data: {
        id: fixture.id,
        email: fixture.email,
        firstName: fixture.firstName,
        lastName: fixture.lastName,
        phone: fixture.phone,
        status: fixture.status,
        roleId,
        documentType: fixture.documentType,
        documentNumber: fixture.documentNumber,
        ...(fixture.role === 'PATIENT' && process.env.DEMO_PATIENT_PASSWORD
          ? {
              passwordHash: await hashLocalPassword(process.env.DEMO_PATIENT_PASSWORD),
              passwordUpdatedAt: new Date(),
            }
          : {}),
        ...(fixture.role === 'PARAMEDIC' && process.env.DEMO_PARAMEDIC_PASSWORD
          ? {
              passwordHash: await hashLocalPassword(process.env.DEMO_PARAMEDIC_PASSWORD),
              passwordUpdatedAt: new Date(),
            }
          : {}),
      },
    });
  }

  private async ensureRecord<T extends DemoRecord>(
    label: string,
    id: string,
    findById: () => Promise<T | null>,
    findByUnique: () => Promise<T | null>,
    isCompatible: (record: T) => boolean,
    create: () => Promise<T>,
  ): Promise<T> {
    const existingById = await findById();
    const existingByUnique = await findByUnique();

    if (existingById) {
      if (!isCompatible(existingById) || (existingByUnique && existingByUnique.id !== id)) {
        throw new Error(`Demo ${label} collision detected.`);
      }
      return existingById;
    }

    if (existingByUnique) {
      throw new Error(`Demo ${label} unique-key collision detected.`);
    }

    return create();
  }
}
