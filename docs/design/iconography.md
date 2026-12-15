# Iconography

The current Expo-compatible icon provider is `@expo/vector-icons` with Ionicons. It is wrapped by the typed `Icon` component and the semantic `iconNames` registry.

Consumers use names such as `medical`, `notifications`, `chevronForward`, and `shield`; they do not select arbitrary glyph strings in new Design System code. Accessibility labels are supplied for meaningful standalone icons. Decorative icons omit the label.

Ionicons is an implementation provider, not a claim of visual fidelity to the prototype. The [Design System audit](magic-patterns-audit.md#iconography) confirmed that the official reference uses Lucide; the migration of `Icon` and its registry is tracked separately. Do not add a second icon runtime alongside the replacement.
