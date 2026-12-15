# MediAlert mobile

Expo and React Native client of MediAlert. Architecture and rules are in
[`AGENTS.md`](AGENTS.md), [`docs/mobile/`](../../docs/mobile/) and, for the
Design System, [`docs/design/`](../../docs/design/).

Run the commands below from the repository root with the Node.js and npm
versions declared in the root `package.json`. Each one also runs from this
directory without the `--workspace` flag.

## Development

| Command | What it does |
| --- | --- |
| `npm run dev:mobile` | Starts Expo |
| `npm run dev:design-system` | Opens the development-only Design System catalog on the web |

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
| `npm run test:logic:coverage` | Mobile logic: `src/features` and `src/application` | `jest.logic.config.js` | `coverage/logic/` |

Open `coverage/<scope>/lcov-report/index.html` for the per-file report. The
`coverage/` folder is ignored by git.

### Thresholds

A run fails when coverage drops below its threshold.

| Scope | Statements | Branches | Functions | Lines | Target for S4 |
| --- | --- | --- | --- | --- | --- |
| Design System | 95% | 95% | 95% | 95% | 95% |
| Mobile logic | 25% | 35% | 20% | 24% | 85% |

The mobile logic thresholds are floors taken from the coverage measured when
they were introduced, so the current state passes and coverage cannot go down.
When a change adds tests, raise the floors to the new measured values, rounded
down. MAF-51 brings mobile logic to the 85% target by the end of S4. See
[`docs/mobile/testing-strategy.md`](../../docs/mobile/testing-strategy.md).
