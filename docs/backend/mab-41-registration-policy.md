# MAB-41 — Public Registration Policy

## Policy

Public registration is limited to the `PATIENT` role. `PARAMEDIC`, `DRIVER`,
and `ADMIN` cannot be self-assigned from a public request.

The `SignupParametersDto` validates `roleType=PATIENT`, and
`AuthenticationService.signUp` repeats the policy before querying PostgreSQL,
creating a user, or calling Cognito. Rejected role requests therefore produce
no local record and no provider identity.

## Provider behavior

- `AUTH_PROVIDER=local`: public registration remains disabled as required by
  MAB-44. The service rejects the request before any PostgreSQL operation. Local
  accounts are provisioned only through the controlled MAB-29/MAB-44 demo seeds
  or another explicitly authorized backend process.
- `AUTH_PROVIDER=cognito`: only a `PATIENT` request may enter the existing
  Cognito sign-up flow. Cognito is never called for a rejected role.

Rejected registration requests use the existing MAB-35 unauthorized mapping;
they do not disclose whether a database user or Cognito identity exists.

## Validation versus service rejection

- `400 Bad Request` is returned when the request payload fails DTO validation,
  including a missing, invalid, or non-`PATIENT` `roleType`. The service is not
  entered and neither PostgreSQL nor Cognito is called.
- `401 Unauthorized` is returned when a structurally valid `PATIENT` request
  conflicts with the persisted account policy, such as an existing
  `PARAMEDIC`, `DRIVER`, or `ADMIN` account in `PENDING_CONFIRMATION` status.
  The service rejects the request before resending a confirmation code, calling
  Cognito, creating a user, or changing persistence.

## Role and profile protection

Public registration does not accept a privileged role. Profile updates continue
to use `UpdateUserParametersDto`, which contains only permitted profile fields;
role, account status, Cognito subject, password hash, session, and user ID fields
are rejected by the global validation pipe. Role changes require a controlled
backend operation and are not part of public registration or self-service
profile updates.

## Seeds and Mobile compatibility

Synthetic patient and paramedic accounts remain provisioned by the existing
MAB-29/MAB-44 seed flow with environment-provided passwords. No seed behavior,
Mobile source, AWS infrastructure, or database migration is changed by MAB-41.
The request shape remains compatible with Mobile, but non-patient public role
values are intentionally rejected by the server policy.

## Verification

Tests cover:

- local registration rejected before PostgreSQL or provider calls;
- Cognito registration accepted only for `PATIENT`;
- `PARAMEDIC`, `DRIVER`, and `ADMIN` requests rejected before persistence or
  Cognito;
- controlled patient Cognito registration preserving the existing flow;
- profile DTO rejection of privileged fields through the existing MAB-40
  validation boundary.

The focused registration and DTO suites pass with 28 tests. The complete
Backend suite passes with 16 suites and 135 tests (3 suites and 16 tests remain
skipped by the existing test configuration).
