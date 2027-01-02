# MediAlert mobile

Expo and React Native client of MediAlert. Architecture and rules are in
[`AGENTS.md`](AGENTS.md), [`docs/mobile/`](../../docs/mobile/) and, for the
Design System, [`docs/design/`](../../docs/design/).

Run the commands below from the repository root with the Node.js and npm
versions declared in the root `package.json`. Each one also runs from this
directory without the `--workspace` flag.

## Development

Copy `.env.example` to `.env` before the first start. The app stops at startup
if `EXPO_PUBLIC_API_URL` is missing or is not an `http` or `https` URL (see
[`docs/mobile/configuration.md`](../../docs/mobile/configuration.md)).

| Command | What it does |
| --- | --- |
| `npm run dev:mobile` | Starts Expo |
| `npm run dev:design-system` | Opens the development-only Design System catalog on the web |

### Simulated sign-in

During Sprint 1, sign-in uses `authStaticRepository`, not the API. Its
fictitious accounts, password, and the document numbers that simulate a lost
connection or a server failure are defined in
[`src/features/authentication/data/authStaticRepository.ts`](src/features/authentication/data/authStaticRepository.ts).
A patient account lands on `/home` and a paramedic account on `/emergencies`;
each role can only open its own routes. Use "Cerrar sesión" at the bottom of
each home to switch accounts.
The account in `STATIC_EXPIRING_DOCUMENT` signs in normally but its renewal is
rejected, so reopening the app with it shows "Tu sesión expiró".
The accounts in `staticRestoreFailureDocuments` sign in normally, but the first
renewal after reopening the app fails without connection or with a server
error; "Reintentar" then restores the session.

The session is stored with `expo-secure-store` on iOS and Android and survives
restarts. On the web it lives in memory and is lost on reload. A custom
development client must be rebuilt to include `expo-secure-store`.

## Validation

| Command | What it does |
| --- | --- |
| `npm run typecheck --workspace apps/mobile` | Type checks the app with `tsc` |
| `npm run lint --workspace apps/mobile` | Lints with the Expo ESLint config and the architecture boundary rules |
| `npm run test:mobile` | Runs every Jest suite under `src/`, including the architecture tests |

## Coverage

Coverage is measured in two separate scopes. Both run the same suites; they
only change what is measured and where the report goes.

| Command | Scope | Config | Report |
| --- | --- | --- | --- |
| `npm run test:design-system:coverage` | `src/design-system` (components, layouts, typography, tokens, and theme; not the catalog) | `jest.config.js` | `coverage/design-system/` |
| `npm run test:logic:coverage` | Mobile logic: `src/features`, `src/application`, and `src/core` | `jest.logic.config.js` | `coverage/logic/` |

Open `coverage/<scope>/lcov-report/index.html` for the per-file report. The
`coverage/` folder is ignored by git.

### Thresholds

A run fails when coverage drops below its threshold.

| Scope | Statements | Branches | Functions | Lines | Target for S4 |
| --- | --- | --- | --- | --- | --- |
| Design System | 95% | 95% | 95% | 95% | 95% |
| Mobile logic | 91% | 91% | 87% | 91% | 85% |

The mobile logic thresholds are floors taken from the coverage measured when
they were introduced, so the current state passes and coverage cannot go down.
When a change adds tests, raise the floors to the new measured values, rounded
down. MAF-51 brings mobile logic to the 85% target by the end of S4. See
[`docs/mobile/testing-strategy.md`](../../docs/mobile/testing-strategy.md).
