-- Add the provider subject as an optional external identity key.
ALTER TABLE "users" ADD COLUMN "cognitoSubject" TEXT;

-- PostgreSQL permits multiple NULL values, preserving existing unlinked users.
CREATE UNIQUE INDEX "users_cognitoSubject_key" ON "users"("cognitoSubject");
