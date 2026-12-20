-- Protect durable user profiles from accidental hard deletes.
ALTER TABLE "addresses" DROP CONSTRAINT "addresses_userId_fkey";
ALTER TABLE "patient" DROP CONSTRAINT "patient_userId_fkey";
ALTER TABLE "paramedic" DROP CONSTRAINT "paramedic_userId_fkey";
ALTER TABLE "driver" DROP CONSTRAINT "driver_userId_fkey";

ALTER TABLE "addresses"
    ADD CONSTRAINT "addresses_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "patient"
    ADD CONSTRAINT "patient_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "paramedic"
    ADD CONSTRAINT "paramedic_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "driver"
    ADD CONSTRAINT "driver_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Index non-unique foreign keys used by joins and referential checks.
CREATE INDEX "users_roleId_idx" ON "users"("roleId");
CREATE INDEX "users_companyId_idx" ON "users"("companyId");
CREATE INDEX "patient_insuranceProviderId_idx" ON "patient"("insuranceProviderId");
CREATE INDEX "paramedic_companyId_idx" ON "paramedic"("companyId");
CREATE INDEX "paramedic_ambulanceId_idx" ON "paramedic"("ambulanceId");
CREATE INDEX "driver_companyId_idx" ON "driver"("companyId");
CREATE INDEX "Vehicle_paramedicId_idx" ON "Vehicle"("paramedicId");
CREATE INDEX "Vehicle_companyId_idx" ON "Vehicle"("companyId");
CREATE INDEX "ambulance_driverId_idx" ON "ambulance"("driverId");
CREATE INDEX "ambulance_companyId_idx" ON "ambulance"("companyId");
CREATE INDEX "emergency_patientId_idx" ON "emergency"("patientId");
CREATE INDEX "emergency_companyId_idx" ON "emergency"("companyId");
CREATE INDEX "notification_emergencyId_idx" ON "notification"("emergencyId");
CREATE INDEX "notification_paramedicId_idx" ON "notification"("paramedicId");
CREATE INDEX "company_insuranceProviderId_idx" ON "company"("insuranceProviderId");

-- Experience is optional, but it cannot be negative when present.
ALTER TABLE "paramedic"
    ADD CONSTRAINT "paramedic_yearsExperience_non_negative"
    CHECK ("yearsExperience" IS NULL OR "yearsExperience" >= 0);
