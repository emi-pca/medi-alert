-- Persist evidence that the backend started the controlled provider-registration flow.
ALTER TABLE "users"
    ADD COLUMN "providerRegistrationStartedAt" TIMESTAMP(3);
