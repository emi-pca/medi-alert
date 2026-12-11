# Mobile Application Rules

- Keep Expo configuration, routing, and React Native dependencies inside `apps/mobile`.
- Keep reusable visual primitives and tokens in `src/design-system`; business features consume them but do not own them.
- Keep API access in feature services or a dedicated transport layer. Do not import backend modules or Prisma types.
- Preserve existing screens and components until a dedicated design-system audit authorizes changes.
- Use strict TypeScript and validate navigation/API boundaries explicitly.
- Prefer deterministic tests and avoid arbitrary timing in UI synchronization.

## Design System rules

- `src/design-system/tokens.ts` is the single source of truth for visual values; components must consume semantic tokens instead of raw hexadecimal values.
- `src/design-system/index.ts` is the public import surface. Do not import icons directly from `@expo/vector-icons` in new components; use `Icon` and its typed semantic registry.
- The Design System may depend on React Native, Expo primitives, and local tokens only. It must not depend on features, networking, authentication, backend code, persistence, or domain state.
- Components must expose typed props, accessible states, and deterministic tests. Domain-specific status mapping belongs in feature modules.
- The catalog route is guarded by `__DEV__` and must never be used as a production screen.
