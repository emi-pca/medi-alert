# Component inventory

## Foundations

- `AppText`: semantic typography.
- `Icon`: typed semantic icon registry.
- `Surface`: bordered content surface.
- `LoadingSkeleton`: loading placeholder.
- `ScreenContainer`, `ScreenScroll`, `KeyboardForm`: reusable layout boundaries.

## Controls and feedback

- `Button`, `IconButton`, `TextField`, `Switch`, `SegmentedControl`, `SelectTile`.
- `Badge`, `Avatar`, `StateView`.

## Navigation and composition

- `TopBar`, `TabBar`, `ListRow`.

`StatusBadge` is not a neutral primitive: its status vocabulary is tied to emergency lifecycle semantics. It now lives at `apps/mobile/src/features/emergencies/components/StatusBadge.tsx` and is not exported by the Design System. BottomSheet and Toast are not implemented in this phase because no current contract or verified reference was available.
