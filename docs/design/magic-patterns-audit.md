# Design System audit against Magic Patterns

This audit compares `apps/mobile/src/design-system` with the official visual
reference: the Magic Patterns project "Mobile Emergency Response App", version 2
("Rediseño 2.0 · Paciente + Paramédico"), linked from the root README.

Sources in the reference:

- `/design-system` (Fase 6, "Design System compartido"): color scales,
  typography, spacing and shape, and the React Native component catalog.
- `/pantallas` (all 61 screens): icons and font sizes actually used.
- `/inventario` (Fase 3): decisions about the previous Figma screens.

Audited on 2026-12-15. Repository state: `main` after the Mobile ADRs.

## Summary

The tokens and typography already match the reference. The main differences
are the icon library, a few primitive variants, the screen margin, and the
components that do not exist yet. This audit authorizes the changes listed in
[Work to create or adjust](#work-to-create-or-adjust); existing screens and
components are otherwise preserved, as required by `apps/mobile/AGENTS.md`.

## Tokens

### Color

| Scale (reference → repository) | Reference values | Repository | Result |
| --- | --- | --- | --- |
| `brand` → `brand` | 50 `#EAF3FB`, 100 `#D3E6F7`, 500 `#217BC3`, 600 `#1A69AB`, 700 `#145589`, 900 `#0B3558` | Same values, plus 300 `#86B9E3` for focus | Match |
| `sos` → `sos` | 50 `#FDEDEC`, 100 `#FAD4D3`, 500 `#E0312B`, 600 `#C8231E`, 700 `#A11A16` | Same values | Match |
| `ok` → `success` | 50 `#E7F5EE`, 600 `#12805C`, 700 `#0D6649` | Same values, plus 100 | Match; different scale name |
| `warn` → `warning` | 50 `#FFF4E0`, 600 `#A35500` | Same values, plus 100 | Match; different scale name |
| `ink` → `ink` | 900, 700, 500, 300, 200, 100, 50 | Same values, plus 400, 600, 800 | Match |

The reference reserves red for SOS, new alerts, and critical errors. The
repository already maps `emergency` and `error` to `sos.500`. The primitive
scale names differ (`ok`/`warn` against `success`/`warning`); `Badge` already
exposes the reference names as tones, so no rename is needed.

### Spacing, shape, and motion

| Token | Reference | Repository | Result |
| --- | --- | --- | --- |
| Spacing scale | 4, 8, 12, 16, 20, 24, 32 | 4, 8, 12, 16, 20, 24, 32, 40 | Match |
| Screen margin | 20 | 16 (`spacing.lg` in `layouts/Screen.tsx`) | **Differs** |
| Radius | 12 inputs, 16 cards and large buttons, 28 sheets, full pills | `input` 12, `card` 16, `sheet` 28, `pill` 999 | Match |
| Elevation | Only sheets and floating elements over the map | `low` and `medium`; `SegmentedControl` uses `low` | **Differs** |
| Touch target | 44 minimum, rows 56, main button 56 | `touchTarget` 44, `row` 56, `buttonLarge` 56 | Match |
| Motion | 150–250 ms, `cubic-bezier(0.23,1,0.32,1)`, respects reduce motion | `fast` 150, `normal` 200, `slow` 250, same curve | Match; reduce motion is not wired in any component yet |

## Typography

The reference uses Inter only, replacing the nine families of the previous
Figma design, with a 12 px minimum and a 15 px body.

| Variant | Reference | Repository | Result |
| --- | --- | --- | --- |
| display | 34 / 700 | 34 / 41 / 700 | Match |
| title-1 | 28 / 700 | 28 / 34 / 700 | Match |
| title-2 | 22 / 700 | 22 / 27 / 700 | Match |
| headline | 17 / 600 | 17 / 22 / 600 | Match |
| body | 15 / 400 | 15 / 22 / 400 | Match |
| caption | 13 / 500 | 13 / 18 / 500 | Match |

The screens also use 12, 14, and 16 px text for badges and secondary labels,
and 11 px or smaller only inside the device frame (status bar). The
repository's `badge` (14) and input (17) sizes are compatible. The compatibility
aliases `title`, `heading`, and `label` remain until the existing screens
migrate to the canonical names.

## Iconography

| Aspect | Reference | Repository |
| --- | --- | --- |
| Library | Lucide | Ionicons (`@expo/vector-icons`) |
| Icons in use | About 66 across the 61 screens (excluding status bar glyphs) | 27 semantic names in `iconNames` |

Icons used by the screens: activity, ambulance, badge-check, bell, bone, box,
brain, check, chevron-down, chevron-left, chevron-right, circle-check,
circle-question-mark, circle-x, clock, corner-up-left, corner-up-right,
credit-card, download, droplet, eye-off, file-heart, file-text,
heart-handshake, heart-pulse, history, house, id-card, inbox, key-round,
loader-circle, locate-fixed, locate-off, lock, log-out, map-pin, map-pin-off,
message-circle, moon, navigation, notebook-pen, phone, pill, plus, receipt,
refresh-cw, route-off, scale, scan-face, send, server-crash, settings, share-2,
shield-alert, shield-check, shield-off, shield-plus, siren, smartphone,
stethoscope, timer, triangle-alert, user, users, wifi-off, wind.

The `Icon` component and its semantic registry already isolate the provider:
features use names such as `medical` and never import glyphs. Moving the
provider to Lucide therefore changes the registry and the `Icon`
implementation, not the features. It requires `lucide-react-native` and
`react-native-svg`, installed with `npx expo install`. This resolves the
pending Lucide validation in [`iconography.md`](iconography.md).

## Components

The reference catalog has 19 components. Status against the repository:

| Reference component | Reference API | Repository | Result |
| --- | --- | --- | --- |
| Button | `variant size icon loading`; primary, sos, success, secondary, outline, ghost, danger; lg 56, md 48, sm 40 | Same variants and sizes, leading and trailing icon, loading | Match |
| IconButton | `icon label variant`; plain, soft, surface, brand | Icon as `children`, required `accessibilityLabel`, no variants | **Adjust** |
| StatusBadge | `status role`; one server state, label per role | `features/emergencies/components/StatusBadge.tsx`, one label per state | **Adjust** (feature) |
| Badge | `tone label`; brand, sos, warn, ok, ink | Same tones | Match |
| EmergencyRow | `type status role meta` | Does not exist | **Create** (feature) |
| MapView | `progress route focus` | Does not exist | **Create** (feature) |
| BottomSheet | `snapPoints`; state, person, actions | Does not exist | **Create** |
| TopBar | `title onBack large right`; standard, large title, close | `title onBack large right` | Match; close variant through `right` |
| TabBar | `role active`; patient and paramedic tabs | `items selectedId onSelect`; items supplied by the feature | Match (labels stay in features) |
| ListRow | `icon label description trailing`; navigable, value, switch, destructive | `icon label description trailing onPress`; value and switch through `trailing` | **Adjust**: destructive variant |
| SelectTile | `icon label selected` | Same | Match |
| SegmentedControl | `options value`; 2–3 options | Same | Match; remove shadow |
| TextField | `label hint error`; default, error, readOnly | `label hint error large`, native props | Match |
| Switch | `checked tone`; brand, ok | Same | Match |
| StateView | `icon tone title description primary secondary`; error, empty, success, loading | Same tones, primary and secondary actions | Match |
| Toast | `icon title action` | Does not exist | **Create** |
| PaymentMethodRow | `method selectable` | Does not exist | **Create** (feature) |
| TransactionRow | `tx`; paid, pending, rejected, refunded | Does not exist | **Create** (feature) |
| Avatar | `initials size`; sm, md, lg | Same | Match |

Repository components without a reference entry: `AppText`, `Icon`,
`Surface`, `LoadingSkeleton`, and the layouts (`ScreenContainer`,
`ScreenScroll`, `KeyboardForm`). They are foundations used by the reference
components and stay as they are.

### Ownership

`apps/mobile/AGENTS.md` keeps domain-specific status mapping out of neutral
primitives. Therefore:

- `StatusBadge` (role labels), `EmergencyRow`, `PaymentMethodRow`, and
  `TransactionRow` belong to their features and compose `Badge` and `ListRow`.
- `Toast` and `BottomSheet` are neutral and belong to the Design System.
- `MapView` depends on a map library (`react-native-maps` in the reference
  stack). The Design System may depend only on React Native, Expo primitives,
  and local tokens, so the map lives in the tracking feature unless a later
  decision says otherwise.

The reference also suggests `@gorhom/bottom-sheet` for BottomSheet;
`react-native-reanimated` and `react-native-gesture-handler` are already
installed.

## Work to create or adjust

| Sprint | Work | Owner | Ticket |
| --- | --- | --- | --- |
| S1 | Move `Icon` to Lucide and extend the registry; add IconButton variants; set the screen margin to 20; remove the SegmentedControl shadow | Design System | MAF-59 |
| S1 | Create Toast with success, warning, and error variants | Design System | MAF-13 |
| S1 | Add the destructive ListRow variant for sign-out | Design System | MAF-18 |
| S2 | Create BottomSheet and EmergencyRow | Design System and emergencies feature | MAF-27 |
| S2 | Add role labels to StatusBadge | Emergencies feature | MAF-28, MAF-32 |
| S3 | Create MapView | Tracking feature | MAF-34 |
| S4 | Create PaymentMethodRow and TransactionRow | Payments feature | MAF-55, MAF-56, MAF-57 |
| S4 | Final visual adjustment against Magic Patterns | All | MAF-49 |

Reduce-motion support is required by the reference for every animated
component; it starts with Toast (MAF-13) and BottomSheet (MAF-27).
