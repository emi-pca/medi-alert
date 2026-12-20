# Cognito Identity Linking

## Identity key

`User.cognitoSubject` stores the validated Cognito `sub` claim. The field is
nullable during the migration period and has a local unique index. The
repository is configured for one Cognito User Pool issuer, so `sub` is unique
within that issuer and a separate issuer column is not required for the current
deployment topology. Supporting multiple issuers would require a composite
`(issuer, subject)` identity key before that topology is enabled.

The local `User.id` remains the primary key. Email remains a user attribute and
is not used as an implicit identity-linking fallback.

## Migration behavior

The MAB-30 migration only adds a nullable column and its unique index. It does
not backfill existing rows, derive subjects from email addresses, or rewrite
the initial migration. Existing users remain valid but unlinked until an
explicit reconciliation operation is authorized.

## Token boundary and guard behavior

The Cognito adapter validates the JWT signature, issuer, and required identity
claims before exposing `sub` through the provider-agnostic authentication
contract. Tokens, JWTs, refresh tokens, and credentials are never persisted.

`AuthenticatorGuard` resolves users by `cognitoSubject` only and requires the
resolved local account to be `ACTIVE`. A valid Cognito token whose subject is
not linked to a local user is rejected; the guard never assigns an identity by
email.

## Controlled linking

`UserService.linkCognitoSubject` accepts the authenticated principal attached by
`AuthenticatorGuard`; it does not accept an administrator ID from a request
body. The repository re-checks that principal as an active local `ADMIN`, then
performs authorization, conflict checks, and the conditional update in one
database transaction. Repeating the same user/subject link is idempotent.
Replacing an existing subject or linking a subject already owned by another
user fails without changing either record. Conditional updates also reject two
different subjects racing to claim the same local user.

The operation is exposed through the user service for MAB-6 orchestration. No
new public linking endpoint or Cognito provisioning flow is introduced by
MAB-30.

## First administrator bootstrap

The first administrator cannot self-elevate through a public request. An
operator must provision the local `ADMIN` role and the first verified
`cognitoSubject` through a controlled deployment or one-time operational
reconciliation using the configured User Pool issuer. The operation must be
performed outside public signup and must not accept an email-only mapping.
MAB-6 is responsible for exposing any authenticated administrative workflow
after this bootstrap exists.

## Pending dependencies

MAB-6 must provide the authenticated transport context and final authorization
contract for administrative reconciliation. MAB-30 deliberately does not add a
public linking endpoint, self-service identity claim flow, or role-management
workflow.

MAB-38 remains responsible for stronger JWT cryptographic and semantic
hardening beyond the issuer, signature, `token_use`, and client audience checks
implemented here. MAB-30 does not implement MAB-38's broader JWT scope.

## Provider verification

The Cognito adapter verifies the JWT signature and configured issuer, then
requires `token_use` to be `access` or `id` and matches the corresponding
`client_id` or `aud` to the configured Cognito client. A subject from another
User Pool or client is rejected before local lookup or linking.

## Compatibility

MAB-29 demo users remain valid because `cognitoSubject` is nullable. They are
not automatically linked to Cognito identities.

The existing registration and login flows continue to use email as their
provider username and do not require `cognitoSubject` to create or authenticate
an account. Protected-resource access is intentionally stricter: after login,
the account must be explicitly reconciled before a Cognito token can resolve to
the local user.
