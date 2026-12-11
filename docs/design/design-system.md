# MediAlert Design System

## Scope

The Design System lives in `apps/mobile/src/design-system` and owns reusable visual primitives, semantic tokens, accessibility defaults, layouts, and the development catalog. It does not own navigation, networking, authentication, persistence, API contracts, or feature rules.

The public import surface is `src/design-system/index.ts`. Features consume the Design System; the Design System never imports features.

## Layers

1. `tokens.ts`: primitive and semantic visual values.
2. `theme.ts`: compatibility aliases for the migration already in progress.
3. `components/`: composable primitives and compound UI elements.
4. `layouts/`: safe-area, scroll, and keyboard patterns.
5. `catalog/`: development-only inspection using production components.

`StatusBadge` is retained for compatibility but is classified as domain-facing and should move to the owning feature when that feature is implemented. BottomSheet and Toast remain pending because no approved local reference or current product contract was available.

## Dependency rules

- Allowed: React, React Native, Expo primitives, `react-native-safe-area-context`, and local Design System modules.
- Forbidden: backend imports, Prisma types, API clients, feature services, authentication state, and business workflows.
- New dependencies require an Expo compatibility check and a concrete capability gap.
