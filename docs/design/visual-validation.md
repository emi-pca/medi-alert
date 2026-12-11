# Visual validation

The official visual reference is the Magic Patterns Pantallas URL in the root README. No exported local files were present under `references/magic-patterns`, and the URL could not be inspected through the available web tool during this phase. Therefore this phase does not claim pixel-level fidelity.

The internal catalog is `apps/mobile/src/design-system/catalog/DesignSystemCatalog.tsx` and is exposed through `app/design-system.tsx` only while `__DEV__` is true. It uses production components and tokens, not demonstration duplicates.

Future visual validation must compare controlled screenshots per platform/device and must not update baselines automatically to hide regressions.
