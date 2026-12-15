# Iconography

The icon provider is [Lucide](https://lucide.dev) through `lucide-react-native`, rendered with `react-native-svg`. It matches the official Magic Patterns reference, as confirmed by the [Design System audit](magic-patterns-audit.md#iconography). Both packages are installed with `npx expo install` so their versions follow the Expo SDK.

The provider is wrapped by the typed `Icon` component and the semantic `iconNames` registry in `src/design-system/components/Icon.tsx`. Consumers use names by meaning, such as `medical`, `notifications`, `ambulance`, `location`, or `wifiOff`; they never import Lucide glyphs directly. The registry covers the icons used by the reference screens. To add one, map a new semantic name to the Lucide glyph in the registry; do not add a second icon runtime.

Defaults follow the reference: 2 px stroke, `sizing.iconMedium` (20) for inline icons, and `sizing.iconLarge` (24) inside `IconButton`.

## Accessibility

- Icons without `accessibilityLabel` are decorative: they are hidden from screen readers.
- Meaningful standalone icons receive an `accessibilityLabel`; `Icon` then exposes them with the `image` role. Lucide hides every glyph by default, so `Icon` overrides that explicitly.
- Interactive icons use `IconButton`, whose label describes the action and whose glyph stays decorative.

## Tests

Jest maps `lucide-react-native` to its CommonJS build in `apps/mobile/jest.config.js` (`moduleNameMapper`), because the package's React Native entry is an ES module that Jest does not transform. Tests render the real glyphs; no icon mock is needed.
