# Mobile Application Rules

- Keep Expo configuration, routing, and React Native dependencies inside `apps/mobile`.
- Keep reusable visual primitives and tokens in `src/design-system`; business features consume them but do not own them.
- Keep API access in feature services or a dedicated transport layer. Do not import backend modules or Prisma types.
- Preserve existing screens and components until a dedicated design-system audit authorizes changes.
- Use strict TypeScript and validate navigation/API boundaries explicitly.
- Prefer deterministic tests and avoid arbitrary timing in UI synchronization.
