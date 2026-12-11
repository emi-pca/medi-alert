# Visual validation

The official visual reference is the Magic Patterns Pantallas URL in the root README. No exported local files were present under `references/magic-patterns`, and the URL could not be inspected through the available web tool during this phase. Therefore this phase does not claim pixel-level fidelity.

The internal catalog is `apps/mobile/src/design-system/catalog/DesignSystemCatalog.tsx`. Run `npm run dev:design-system` from the repository root to start the dedicated development harness; it points Expo Router at `src/design-system/catalog/index.tsx` only for that command. It is intentionally not registered as an Expo Router production screen, and the normal `npm run build:mobile` route graph excludes it. It uses production components and tokens, not demonstration duplicates.

Evidence: the production export was inspected and contained no `DesignSystemCatalog`, `Catálogo interno`, or `Design System` catalog strings. The development harness entry is `apps/mobile/src/design-system/catalog/index.tsx`.

Future visual validation must compare controlled screenshots per platform/device and must not update baselines automatically to hide regressions.
