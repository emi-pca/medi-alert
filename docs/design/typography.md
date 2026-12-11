# Typography

Inter is loaded in `apps/mobile/app/_layout.tsx` using `@expo-google-fonts/inter` and Expo SDK 57-compatible `expo-font`.

Canonical variants are display, title-1, title-2, headline, body, and caption, with weights 400, 500, 600, and 700. Compatibility aliases (`title`, `heading`, `label`) remain temporarily for existing screens.

`AppText` centralizes family, size, line height, weight, semantic color, and React Native text props. It does not disable font scaling; truncation, line count, alignment, and accessibility remain available through the underlying `TextProps`.
