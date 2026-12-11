# Iconography

The current Expo-compatible icon provider is `@expo/vector-icons` with Ionicons. It is wrapped by the typed `Icon` component and the semantic `iconNames` registry.

Consumers use names such as `medical`, `notifications`, `chevronForward`, and `shield`; they do not select arbitrary glyph strings in new Design System code. Accessibility labels are supplied for meaningful standalone icons. Decorative icons omit the label.

Lucide was evaluated conceptually against the existing Expo dependency set. It was not introduced because the repository already has a compatible icon provider and adding a second icon runtime would increase bundle and maintenance cost. Revisit this decision only with visual evidence from the official reference.
