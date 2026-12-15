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

`StatusBadge` is owned by `apps/mobile/src/features/emergencies/components/StatusBadge.tsx`; it is not exported by the neutral Design System. Toast and BottomSheet are pending; the [Design System audit](magic-patterns-audit.md) lists them with the other components to create or adjust.

## Dependency rules

- Allowed: React, React Native, Expo primitives, Expo-compatible typography/runtime packages (`@expo-google-fonts/inter`, `expo-font`, `expo-splash-screen`), `react-native-safe-area-context`, the icon runtime (`lucide-react-native` over `react-native-svg`, used only inside `Icon`), and local Design System modules.
- Forbidden: backend imports, Prisma types, API clients, feature services, authentication state, and business workflows.
- New dependencies require an Expo compatibility check and a concrete capability gap.
