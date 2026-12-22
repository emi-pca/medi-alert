import { RoleType, UserStatus } from '@prisma/client';

export const DEMO_SEED_CONFIRMATION = 'YES';
export const DEMO_COMPANY_NAME = 'Ambulancias Sura Norte';
export const DEMO_INSURANCE_PROVIDER_NIT = '900000001-1';

export const demoFixtures = {
  patientUser: {
    id: '10000000-0000-4000-8000-000000000001',
    email: 'demo.patient@local.medi-alert.test',
    firstName: 'Demo',
    lastName: 'Patient',
    phone: '+57000000101',
    documentType: 'CC' as const,
    documentNumber: '1000000001',
    role: RoleType.PATIENT,
    status: UserStatus.ACTIVE,
  },
  patient: {
    id: 'demo-patient-001',
    clinicalHistory: 'Synthetic demo clinical history',
    allergies: 'None',
  },
  patientAddress: {
    id: '20000000-0000-4000-8000-000000000001',
    addressLine: 'Synthetic Demo Avenue 100',
    city: 'Bogotá',
    countryCode: 'CO',
    countryName: 'Colombia',
  },
  medicalHistory: {
    id: 'demo-medical-history-001',
    chronicDiseases: 'Synthetic demo condition',
    previousTreatments: 'Synthetic demo treatment',
  },
  paramedicUser: {
    id: '10000000-0000-4000-8000-000000000002',
    email: 'demo.paramedic@local.medi-alert.test',
    firstName: 'Demo',
    lastName: 'Paramedic',
    phone: '+57000000102',
    documentType: 'CC' as const,
    documentNumber: '2000000001',
    role: RoleType.PARAMEDIC,
    status: UserStatus.ACTIVE,
  },
  paramedic: {
    id: 'demo-paramedic-001',
    identificationNumber: 'DEMO-PARAMEDIC-001',
    specialty: 'Emergency care',
    yearsExperience: 5,
    certifications: 'Synthetic emergency certification',
    workSchedule: 'Synthetic demo shift',
  },
  driverUser: {
    id: '10000000-0000-4000-8000-000000000003',
    email: 'demo.driver@local.medi-alert.test',
    firstName: 'Demo',
    lastName: 'Driver',
    phone: '+57000000103',
    documentType: 'CC' as const,
    documentNumber: '3000000001',
    role: RoleType.DRIVER,
    status: UserStatus.ACTIVE,
  },
  driver: {
    id: 'demo-driver-001',
    license: 'DEMO-LICENSE-001',
  },
  vehicle: {
    id: 'demo-vehicle-001',
    plate: 'DEMO-001',
    model: 'Synthetic Ambulance Vehicle',
  },
  ambulance: {
    id: 'demo-ambulance-001',
    medicalEquipment: 'Synthetic emergency equipment',
  },
  emergency: {
    id: 'demo-emergency-001',
    location: 'Synthetic Demo Avenue 100, Bogotá',
    dateTime: new Date('2026-01-15T10:00:00.000Z'),
  },
  notification: {
    id: 'demo-notification-001',
    message: 'Synthetic demo emergency notification',
    dateTime: new Date('2026-01-15T10:01:00.000Z'),
  },
} as const;
