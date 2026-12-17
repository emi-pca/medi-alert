# ADR-001: Use an in-house HTTP client over `fetch` with typed errors

**Status:** Accepted\
**Date:** 2026-12-15\
**Jira:** [MAF-10](https://pca-team-wj19bnar.atlassian.net/browse/MAF-10)\
**Pull request:** [#13](https://github.com/emi-pca/medi-alert/pull/13)\
**Supersedes:** None\
**Superseded by:** None

## Context

Real sign-in is the first consumer of the API in the Mobile application. There
is no HTTP client today, and [`configuration.md`](../configuration.md) requires
that capability to arrive together with a consumer, a contract, a security
strategy, and tests. The API URL is already declared as a public variable,
`EXPO_PUBLIC_API_URL`, in
[`apps/mobile/.env.example`](../../../apps/mobile/.env.example).

The Backend returns every error with a single contract, described in
[`docs/backend/error-handling.md`](../../backend/error-handling.md):

```json
{ "statusCode": 400, "error": "Bad Request", "messages": ["..."] }
```

Unknown errors always arrive as a generic `500`. Screens need to distinguish at
least invalid credentials, no connection, expired session, and server failure.

## Decision

Create a minimal HTTP client in `src/core/http`, built on `fetch` with no new
dependencies:

- `createHttpClient({ baseUrl, getAccessToken, onUnauthorized, timeoutMs })`
  returns `get`, `post`, `put`, and `patch` methods typed with generics.
- The base URL comes from `EXPO_PUBLIC_API_URL` and is validated once in
  `src/application/composition`. If it is missing or not a valid URL, the app
  fails at startup in development.
- Every request has a timeout implemented with `AbortController` (15 seconds by
  default).
- Every failure becomes an `HttpError` with a discriminated `kind`:

| `kind` | When | What the user sees |
| --- | --- | --- |
| `network` | `fetch` rejects or there is no connection | "No internet" state with retry |
| `timeout` | The timeout expires | Same state, with retry |
| `unauthorized` | `401` | Invalid credentials or expired session, depending on the use case |
| `forbidden` | `403` | Access not allowed for the role |
| `validation` | `400` or `422` | The screen's own validation messages |
| `conflict` | `409` | A message specific to the use case |
| `server` | `5xx` | "Server error" state with retry |
| `unknown` | Any other status, or a successful response whose body is not JSON | Generic message |

- An error body that does not follow the contract (for example, a gateway
  page) keeps the kind given by its status and leaves `messages` empty.
- `HttpError` keeps the Backend `status` and `messages`, but screens never show
  those texts directly: each feature maps the `kind` to its own Spanish
  message.
- The client never logs request or response bodies, tokens, or headers.
- Presentation code does not use the client. Feature `data` repositories
  receive it and implement the `application` ports, as `homeStaticRepository`
  already does for `HomeRepository`.

## Alternatives considered

- **Axios:** provides interceptors, but adds a dependency and duplicates what
  `fetch` already covers for a small number of endpoints.
- **TanStack Query as the data layer:** handles caching and retries, but
  [`state-management.md`](../state-management.md) rules out global remote state
  until a consumer justifies it.
- **Calling `fetch` from each repository:** would repeat error mapping,
  timeouts, and headers in every feature.

## Consequences

Features share one error contract, and tests can replace the client with a
typed double. `src/core` appears for the first time and only holds
capabilities with a real consumer: the HTTP client and, with ADR-002, session
storage. ESLint and
[`architecture-boundaries.test.js`](../../../apps/mobile/src/architecture/architecture-boundaries.test.js)
must prevent `core` from importing features, `application`, or the Design
System. Automatic retries, caching, and per-screen cancellation stay out of
scope until a use case needs them.

## References

- [`apps/mobile/.env.example`](../../../apps/mobile/.env.example)
- [`docs/mobile/configuration.md`](../configuration.md)
- [`docs/mobile/error-handling.md`](../error-handling.md)
- [`docs/backend/error-handling.md`](../../backend/error-handling.md)
- [ADR-002](ADR-002-session-storage.md)
