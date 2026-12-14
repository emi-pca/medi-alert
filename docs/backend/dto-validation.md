# Backend DTO validation

MediAlert validates HTTP request DTOs at the transport boundary before a
controller delegates to application services. Authentication and Users DTOs
are classes because NestJS needs runtime validation metadata and controlled
transformation for these contracts.

## Global configuration

The backend preserves the following production configuration in `main.ts`:

```typescript
new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  stopAtFirstError: true,
});
```

- `whitelist` removes properties without validation metadata.
- `forbidNonWhitelisted` rejects those properties instead of silently
  accepting an overposted request.
- `transform` creates DTO instances and enables explicit nested transformation.
- `stopAtFirstError` preserves the existing response behavior by stopping after
  the first validation error for a property.

Implicit conversion is intentionally not enabled. A value must already match
the DTO contract; the validation layer does not convert arbitrary strings,
booleans, numbers, dates, or tokens for convenience.

No custom `exceptionFactory` is used. Validation exceptions are handled by the
single global `AppExceptionFilter` described in
[`error-handling.md`](error-handling.md), preserving `statusCode`, `error`,
and `messages` without returning the original payload.

## DTO responsibilities

DTOs are responsible for transport concerns only:

- Required fields and scalar runtime types.
- Empty and whitespace-only values where they are invalid.
- Email, phone, enum, and existing password formats.
- Nested object structure and nested scalar types.
- Rejection of unknown properties through the global pipe.

DTOs do not perform database queries, Cognito calls, authorization checks,
ownership checks, unique-constraint checks, or business-state transitions.
Those rules remain in application, domain, authorization, or persistence
layers.

`CreateUserParametersDto` remains an internal application type and does not
receive `class-validator` decorators because it is not an HTTP boundary.

## Required, optional, and nullable values

The current policy distinguishes the following values:

| Input | Meaning | Current behavior |
| --- | --- | --- |
| Property omitted | No value supplied | Required fields fail; optional fields are skipped |
| `undefined` | No value supplied | Required fields fail; optional fields are skipped |
| `null` | Explicit null | Required fields fail; `IsOptional` fields preserve existing acceptance |
| `""` | Empty string | Rejected for hardened string fields |
| Whitespace-only string | No meaningful content | Rejected for hardened opaque, name, phone, and address fields |
| Non-empty valid value | Contract value | Validated by its declared decorators |

`UpdateUserParametersDto` remains a full `PUT` contract for `firstName`,
`lastName`, and `phone`; it is not converted into a `PartialType`. The existing
`address: null` behavior is preserved: it is accepted by transport validation
and does not delete the persisted address. A future contract decision is
required before changing that behavior.

Optional `addressLine2` and `postalCode` preserve the existing `IsOptional`
semantics for omitted and null values. When supplied with a non-null value,
they must be non-empty strings containing non-whitespace content.

## Authentication input policy

Passwords, ID tokens, refresh tokens, and confirmation codes are treated as
opaque strings. The DTOs validate presence, string type, non-empty content, and
non-whitespace content without trimming, lowercasing, uppercasing, or applying
provider-specific token formats.

Sign-up and password-reset confirmation passwords retain the existing password
policy. Sign-in passwords do not receive the sign-up policy; they only require
a non-empty string because authentication-provider policy belongs to the
authentication flow.

Names are validated as non-empty strings and accept letters, combining marks,
spaces, apostrophes, periods, and hyphens. No arbitrary length limit is added.

Email and phone values retain their existing format validators. No automatic
normalization is performed in DTOs. The repository currently normalizes email
and phone during sign-up, while other authentication flows pass the original
values to their services. This inconsistency is documented and intentionally
deferred because resolving it may require an API and Mobile contract decision.

## Nested address validation

`UpdateUserParametersDto.address` uses `@Type` and `@ValidateNested` with
`UpdateAddressParametersDto`. For non-null supplied values, `@IsNotEmptyObject`
rejects arrays, scalar values, and empty objects. `IsOptional` intentionally
preserves the existing `address: null` behavior. Nested properties have
explicit string and non-empty validation.

Unknown nested properties are rejected through the same whitelist and
`forbidNonWhitelisted` configuration used at the root request boundary.

Example of a valid update payload:

```json
{
  "firstName": "Ana María",
  "lastName": "O'Connor-Smith",
  "phone": "+573001234567",
  "address": {
    "addressLine": "Main Street 1",
    "city": "Bogotá",
    "countryCode": "CO",
    "countryName": "Colombia",
    "provinceCode": "CUN",
    "provinceName": "Cundinamarca"
  }
}
```

Invalid examples include:

```json
{
  "firstName": { "value": "Ana" },
  "lastName": "Smith",
  "phone": "+573001234567",
  "internalRole": "ADMIN"
}
```

```json
{
  "firstName": "Ana",
  "lastName": "Smith",
  "phone": "+573001234567",
  "address": []
}
```

Both requests are rejected before the controller reaches its application
logic.

## Security guidance

- Do not add internal roles, permissions, ownership identifiers, or status
  fields to profile DTOs unless the API contract explicitly permits them.
- Do not log passwords, tokens, confirmation codes, or complete request bodies.
- Do not use DTO decorators for authorization or database-backed validation.
- Keep `RoleType.ADMIN` protection in the sign-up application service; the enum
  validator only checks transport shape.
- Keep `PATCH /users/status` authorization separate from DTO validation. The
  current authenticated-user route can change the caller's status; this is a
  confirmed authorization finding and should be addressed by a dedicated
  authorization ticket. No linked ticket was verified during MAB-25.
- Keep `GET /users/phone/registered` unchanged in this ticket even though its
  body-based request contract is fragile across HTTP clients and proxies.

## Adding a new DTO

1. Keep the DTO at the owning HTTP module boundary.
2. Use a class when runtime validation or transformation is required.
3. Add explicit type, presence, format, and content decorators according to
   the actual contract; do not add redundant validators.
4. Use `@Type` and `@ValidateNested` for nested DTOs.
5. Add positive and negative unit tests, including null, undefined, empty,
   invalid-type, and unknown-property cases where relevant.
6. Add an HTTP integration test when behavior depends on the global pipe.
7. Confirm that validation errors remain compatible with MAB-24.
8. Document any potentially breaking hardening and any deferred contract
   decision.

## Known limitations and deferred decisions

- Email and phone normalization remains inconsistent across authentication
  flows and requires a functional/API contract decision.
- `address: null` remains accepted and does not remove an existing address.
- `GET /users/phone/registered` still accepts its existing body contract.
- Stable machine-readable error codes remain part of MAB-5/MAB-35 and are not
  introduced here.
- Authorization hardening for user status changes is outside DTO validation.
