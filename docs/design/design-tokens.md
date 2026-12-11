# Design tokens

`apps/mobile/src/design-system/tokens.ts` is the canonical source.

- Primitive color scales: Brand, SOS, Success, Warning, and Ink.
- Semantic colors: background, surface, text, border, actions, emergency, success, warning, error, disabled, focus, and overlay.
- Foundations: spacing, sizing, radii, border widths, elevation, opacity, motion, icon sizes, and typography.

Components must reference semantic tokens. Primitive scales are appropriate for token definitions, documentation, and catalog swatches, not for arbitrary component styling.

Values explicitly supplied by the design brief are implemented. Values without evidence from the unavailable prototype are provisional and should be revisited during visual validation.
