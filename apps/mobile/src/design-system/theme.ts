import { primitiveColors, semanticColors, spacing as tokenSpacing, sizing, typography as tokenTypography } from './tokens';

export { borderWidths, elevation, motion, opacity, radii, sizing } from './tokens';
export type { SemanticColor, TypographyVariant } from './tokens';

/** Backward-compatible aliases for existing screens while migration continues. */
export const colors = {
  ...semanticColors,
  brand50: primitiveColors.brand[50], brand100: primitiveColors.brand[100], brand300: primitiveColors.brand[300], brand500: primitiveColors.brand[500], brand600: primitiveColors.brand[600], brand700: primitiveColors.brand[700], brand900: primitiveColors.brand[900],
  sos50: primitiveColors.sos[50], sos100: primitiveColors.sos[100], sos500: primitiveColors.sos[500], sos600: primitiveColors.sos[600], sos700: primitiveColors.sos[700],
  ok50: primitiveColors.success[50], ok100: primitiveColors.success[100], ok600: primitiveColors.success[600], ok700: primitiveColors.success[700],
  warn50: primitiveColors.warning[50], warn100: primitiveColors.warning[100], warn600: primitiveColors.warning[600],
  ink50: primitiveColors.ink[50], ink100: primitiveColors.ink[100], ink200: primitiveColors.ink[200], ink300: primitiveColors.ink[300], ink400: primitiveColors.ink[400], ink500: primitiveColors.ink[500], ink600: primitiveColors.ink[600], ink700: primitiveColors.ink[700], ink800: primitiveColors.ink[800], ink900: primitiveColors.ink[900],
  primary: semanticColors.primaryAction, primarySoft: semanticColors.secondaryAction, danger: semanticColors.error,
} as const;

export const spacing = tokenSpacing;
export const typography = tokenTypography;
export const layout = { screenPadding: tokenSpacing.lg } as const;
export const interaction = { minTouchTarget: sizing.touchTarget, rowHeight: sizing.row, buttonHeight: sizing.buttonMedium, primaryButtonHeight: sizing.buttonLarge, sosSize: 212 } as const;
