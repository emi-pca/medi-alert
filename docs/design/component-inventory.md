# Component inventory

Status against the Magic Patterns catalog, from the
[Design System audit](magic-patterns-audit.md). **Match** means the component
already follows the reference; **Adjust** and **Create** name the ticket that
changes it.

## Foundations

| Component | Status | Ticket |
| --- | --- | --- |
| `AppText` (semantic typography) | Match | — |
| `Icon` (typed semantic icon registry) | Match: Lucide, with the reference icons in the registry | MAF-59 |
| `Surface` (bordered content surface) | Match | — |
| `LoadingSkeleton` (loading placeholder) | Match | — |
| `ScreenContainer`, `ScreenScroll`, `KeyboardForm` (layouts) | Match: 20 px screen margin (`layout.screenPadding`) | MAF-59 |

## Controls and feedback

| Component | Status | Ticket |
| --- | --- | --- |
| `Button` | Match | — |
| `SosButton` | Match: 212 pt red circle with halo; it cannot be disabled | MAF-22 |
| `IconButton` | Match: `plain`, `soft`, `surface`, and `brand` variants | MAF-59 |
| `TextField` | Match | — |
| `Switch` | Match | — |
| `SegmentedControl` | Match: flat, without elevation | MAF-59 |
| `SelectTile` | Match | — |
| `Badge` | Match | — |
| `Avatar` | Match | — |
| `StateView` | Match | — |
| `StateScreen` | Match: full-screen `StateView` of the reference, with the actions at the bottom | MAF-20 |
| `Toast` | Match: `info`, `success`, `warning`, and `error` tones | MAF-13 |
| `BottomSheet` | Create | MAF-27 |

## Navigation and composition

| Component | Status | Ticket |
| --- | --- | --- |
| `TopBar` | Match | — |
| `TabBar` | Match | — |
| `ListRow` | Adjust: add the destructive variant | MAF-18 |

## Feature-owned components

These follow the reference but carry domain vocabulary, so they live in their
features and compose Design System primitives. They are not exported by the
Design System.

| Component | Location | Status | Ticket |
| --- | --- | --- | --- |
| `StatusBadge` | `apps/mobile/src/features/emergencies/components/StatusBadge.tsx` | Adjust: label per role | MAF-28, MAF-32 |
| `EmergencyRow` | Emergencies feature | Create | MAF-27 |
| `MapView` | Tracking feature | Create | MAF-34 |
| `PaymentMethodRow` | Payments feature | Create | MAF-55, MAF-56 |
| `TransactionRow` | Payments feature | Create | MAF-57 |
