# Backend error handling

MediAlert exposes one normalized HTTP error contract from the backend. The
global `AppExceptionFilter` is the only HTTP exception filter registered by
the application. It is provided through NestJS dependency injection using
`APP_FILTER`, so it can use the same services as the rest of the backend.

## Request flow

Exceptions raised by controllers, guards, pipes, domain services, or database
integrations follow this flow:

1. `mapPrismaException` translates Prisma-specific failures into existing
   persistence errors without introducing HTTP concerns.
2. `ExceptionResponseMapper` classifies framework, domain, and persistence
   errors and selects a safe status, error label, and messages.
3. `AppExceptionFilter` writes the response and logs only the category of
   unexpected failures.

The filter is intentionally an orchestrator. Classification, persistence
translation, response normalization, and logging remain separate so that a
new error mapping does not require changing the HTTP boundary itself.

## NestJS 11 precedence decision

The previous implementation combined a catch-all `DatabaseExceptionFilter`
registered through `APP_FILTER` with `app.useGlobalFilters(new
AppExceptionFilter())`. NestJS builds the filter context from global,
controller, and route filters, then reverses it before selecting the first
matching filter. In addition, `APP_FILTER` providers are added to the global
filter list before filters registered imperatively in `main.ts`. Because the
database filter had no explicit `@Catch()` types, it matched every exception
before the application filter could normalize it.

The final implementation removes that competing catch-all and registers one
global filter through `APP_FILTER`. This makes effective precedence explicit
and stable for exceptions raised by guards, pipes, controllers, and services.

References:

- [NestJS exception filters](https://docs.nestjs.com/exception-filters)
- [NestJS custom providers](https://docs.nestjs.com/fundamentals/custom-providers)

## Public response contract

Responses use the existing structure with one additive field:

```json
{
  "statusCode": 400,
  "code": "VALIDATION_ERROR",
  "error": "Bad Request",
  "messages": ["The request could not be processed."]
}
```

The `code` field is stable, language-independent, and intended for client
logic. The `error` field remains as a deprecated NestJS compatibility label.
HTTP status codes and message arrays are preserved when NestJS has already
produced a structured `HttpException` response, so existing Mobile consumers
can continue to parse the contract.

## Public error code catalog

| Code | HTTP status | Meaning |
| --- | ---: | --- |
| `VALIDATION_ERROR` | 400 | Request syntax or validation failed |
| `UNAUTHENTICATED` | 401 | Authentication is missing or invalid |
| `FORBIDDEN` | 403 | The authenticated identity lacks permission |
| `RESOURCE_NOT_FOUND` | 404 | The requested resource does not exist |
| `CONFLICT` | 409 | The request conflicts with current state or uniqueness |
| `UNPROCESSABLE_ENTITY` | 422 | The request is valid but semantically unprocessable |
| `RATE_LIMITED` | 429 | The request exceeded an external or future rate limit |
| `INTERNAL_ERROR` | 500 | An unexpected server failure occurred |
| `INVALID_CREDENTIALS` | 401 | Authentication credentials are invalid |
| `ACCOUNT_NOT_CONFIRMED` | 403 | The account requires confirmation or a password action |
| `REGISTRATION_CONFLICT` | 409 | Registration conflicts with an existing identity |
| `PATIENT_ALREADY_EXISTS` | 409 | The patient profile already exists |
| `COGNITO_IDENTITY_CONFLICT` | 409 | Cognito identity linking conflicts with local ownership |

Codes must never contain Prisma error identifiers, Cognito exception names, or
localized text. Clients must branch on `code` and `statusCode`, not on
`error` or `messages`.

`401 Unauthorized` responses include `WWW-Authenticate: Bearer` when the API
requires or rejects bearer authentication. Successful `204 No Content`
responses remain unchanged and contain no response body.

Known application and persistence errors are mapped to controlled messages.
Unknown errors always return a generic `500` response. Their message, cause,
stack, serialized object, credentials, tokens, SQL, medical data, and personal
data are never included in the response or logs.

## Mapping rules

| Source                                          | Result                                               |
| ----------------------------------------------- | ---------------------------------------------------- |
| `HttpException`                                 | Preserve status and safe structured fields           |
| Validation pipe                                 | `400 Bad Request` with validation messages           |
| Authentication failures                         | `401` with stable authentication code and localized message |
| Registration duplicates                         | `409 REGISTRATION_CONFLICT` with a generic message to avoid account enumeration |
| User not found                                  | `404 Not Found`                                      |
| Patient user not found                          | `404 Not Found`                                      |
| Patient role mismatch                           | `403 Forbidden`                                      |
| Duplicate patient or database unique constraint | `409 Conflict`                                       |
| Invalid or missing database value               | `400 Bad Request`                                    |
| Database resource not found                     | `404 Not Found`                                      |
| Unexpected database or application error        | Generic `500 Internal Server Error`                  |

Messages are resolved through `Accept-Language` for the supported `en` and `es`
locales, with English as the fallback. The technical code does not change with
the selected locale. OpenAPI schemas remain coordinated with MAB-33.

Changing registration duplicates from `401` to `409` is an intentional contract
change. The response remains generic and does not confirm whether an email or
phone belongs to an existing account. This change must be communicated to
Mobile through the MAB-35/MAB-34 contract coordination.

## Adding a new error

When adding an application error:

1. Define it in the owning domain or integration module.
2. Add its public mapping to `ExceptionResponseMapper` with a safe message.
3. Add a unit test for its status and response shape.
4. Add an integration test when the error can be raised by a guard, pipe,
   controller, or other NestJS boundary.
5. Do not add a second catch-all HTTP filter.

Unexpected failures should remain safe by default. Logging may be expanded
only through an approved structured logging policy that excludes sensitive
values.
