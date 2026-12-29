# Mobile naming conventions

These rules describe what `apps/mobile` already uses and extend it to the
session and networking layers proposed in the
[Mobile ADRs](decisions/README.md). A new file follows the pattern of the most
similar existing file.

## Folders

- Features use lowercase English names, one word when possible:
  `authentication`, `patient`, `emergencies`.
- Layers inside a feature exist only when they have a consumer, as described
  in [`feature-structure.md`](feature-structure.md): `presentation/screens`,
  `presentation/components`, `application`, `application/ports`,
  `application/models`, `application/state`, and `data`.
- Shared technical capabilities without business logic live in
  `src/core/<capability>` (`core/http`, `core/session`), only once their
  consumer exists (ADR-001 and ADR-002).
- Expo Router routes use kebab-case (`recover-password.tsx`), and route groups
  use parentheses (`(patient)`).

Existing exception: `emergencies/components` has no `presentation` folder. It
stays as it is; if that feature grows, new folders follow this guide.

## Files and symbols

| Element | Pattern | Existing or expected example |
| --- | --- | --- |
| Screen | `PascalCase` + `Screen` | `LoginScreen.tsx`, `PatientHomeScreen.tsx` |
| Component | `PascalCase` | `HomeInfoCard.tsx`, `StatusBadge.tsx` |
| Hook | `use` + `PascalCase` | `usePatientHome.ts`, `useSignIn.ts` |
| Port (interface) | `PascalCase` + `Repository` | `LocationRepository.ts`, `AuthRepository.ts` |
| Simulated repository | `camelCase` + `StaticRepository` | `medicalProfileStaticRepository.ts`, `authStaticRepository.ts` |
| Repository over a device capability | `camelCase` + `DeviceRepository` | `locationDeviceRepository.ts` |
| HTTP repository | `camelCase` + `HttpRepository` | `authHttpRepository.ts` |
| Models | `PascalCase` + `Models` | `PatientHomeModels.ts` |
| Discriminated state | `PascalCase` + `State` | `LoadState.ts`, `SessionState.ts` |
| Errors | `PascalCase` + `Error` | classes `SignInError`, `HttpError` |
| Provider | `PascalCase` + `Provider` | `AppProviders.tsx`, `SessionProvider.tsx` |
| Public entry point | `index.ts` | `features/patient/index.ts` |

- The file name matches the main symbol it exports: `LocationRepository.ts`
  exports `LocationRepository`, and `medicalProfileStaticRepository.ts` exports
  `medicalProfileStaticRepository`.
- Simulated data carries `Static` in its name so it is never mistaken for a
  real integration.
- Types received from the Backend use the `Dto` suffix and never leave `data`;
  `application` and `presentation` use their own models.

## Tests

- Jest only runs files under `src/` that end in `.test.ts`, `.test.tsx`, or
  `.test.js` (`testMatch` in `apps/mobile/jest.config.js`). Route files in `app/`
  are thin entry points and are covered through the screens they import.
- A test sits next to the module it covers, with the same name and the
  `.test.ts` or `.test.tsx` suffix: `usePatientHome.test.ts`, `PatientHomeScreen.test.tsx`,
  `medicalProfileStaticRepository.test.ts`, `tokens.test.ts`. Do not use `__tests__`
  folders.
- A test that verifies a shared contract across several modules is named after
  that contract, in the folder of the modules it covers:
  `design-system/components/ComponentContracts.test.tsx`.
- Repository-wide checks live in a folder named after what they verify:
  `src/architecture/architecture-boundaries.test.js`.
- The top-level `describe` uses the name of the module under test:
  `describe('usePatientHome', ...)`, `describe('PatientHomeScreen', ...)`.
- Test doubles are typed objects that implement the port, built inside the
  test with `jest.fn()`, as in `usePatientHome.test.ts`. When several test files need
  the same double, extract a factory named `create<Port>Double` (for example
  `createSessionStorageDouble`) next to the port it implements.
- Variables used inside a `jest.mock` factory must start with `mock`, as Jest
  requires: `mockReact`, `MockIconProps`.
- Tests assert observable behavior; the repository does not use snapshot tests.
- Coverage reports are written to `apps/mobile/coverage/`, which is ignored by
  Git and never committed.
- No real personal or medical data; test documents and names are clearly
  fictitious.

## User-facing text

- Visible text belongs to the feature that shows it and is written in
  Colombian Spanish; the Design System has no text of its own.
