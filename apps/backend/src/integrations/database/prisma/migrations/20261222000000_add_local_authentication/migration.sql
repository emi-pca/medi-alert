-- Add local authentication identity and session storage without changing Cognito links.
CREATE TYPE "DocumentType" AS ENUM ('CC', 'TI', 'CE', 'PPT');
CREATE TYPE "SessionProvider" AS ENUM ('LOCAL', 'COGNITO');

ALTER TABLE "users"
    ADD COLUMN "documentType" "DocumentType",
    ADD COLUMN "documentNumber" TEXT,
    ADD COLUMN "passwordHash" TEXT;

CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "provider" "SessionProvider" NOT NULL,
    "refreshTokenHash" TEXT NOT NULL,
    "previousRefreshTokenHash" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_documentType_documentNumber_key"
    ON "users"("documentType", "documentNumber");
CREATE INDEX "sessions_userId_revokedAt_idx" ON "sessions"("userId", "revokedAt");
CREATE INDEX "sessions_expiresAt_idx" ON "sessions"("expiresAt");

ALTER TABLE "sessions"
    ADD CONSTRAINT "sessions_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
