export const primitiveColors = {
  brand: { 50: '#EAF3FB', 100: '#D3E6F7', 300: '#86B9E3', 500: '#217BC3', 600: '#1A69AB', 700: '#145589', 900: '#0B3558' },
  sos: { 50: '#FDEDEC', 100: '#FAD4D3', 500: '#E0312B', 600: '#C8231E', 700: '#A11A16' },
  success: { 50: '#E7F5EE', 100: '#C9EBD9', 600: '#12805C', 700: '#0D6649' },
  warning: { 50: '#FFF4E0', 100: '#FFE4B3', 600: '#A35500' },
  ink: { 50: '#F6F8FA', 100: '#EDF1F4', 200: '#DCE2E8', 300: '#B8C2CC', 400: '#8A98A6', 500: '#617285', 600: '#4A5B6D', 700: '#334456', 800: '#1C2B3A', 900: '#0B1B2B' },
  white: '#FFFFFF',
} as const;

export const semanticColors = {
  background: primitiveColors.ink[50], surface: primitiveColors.white, surfaceMuted: primitiveColors.ink[100],
  text: primitiveColors.ink[900], textSecondary: primitiveColors.ink[500], textMuted: primitiveColors.ink[500], textSubtle: primitiveColors.ink[500],
  placeholder: primitiveColors.ink[500], tabInactive: primitiveColors.ink[500],
  border: primitiveColors.ink[200], borderStrong: primitiveColors.ink[300], focus: primitiveColors.brand[300],
  primaryAction: primitiveColors.brand[600], primaryActionPressed: primitiveColors.brand[700], secondaryAction: primitiveColors.brand[50],
  emergency: primitiveColors.sos[500], emergencyPressed: primitiveColors.sos[600], success: primitiveColors.success[600],
  warning: primitiveColors.warning[600], error: primitiveColors.sos[500], disabled: primitiveColors.ink[300],
  disabledSurface: primitiveColors.ink[100], overlay: 'rgba(11, 27, 43, 0.48)',
  /** Dark floating surfaces (Toast): ink-900 with white text, white at 75% for secondary text, and brand-300 actions. */
  inverseSurface: primitiveColors.ink[900], textOnInverse: primitiveColors.white, textOnInverseMuted: '#C2C6CA', actionOnInverse: primitiveColors.brand[300],
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 40 } as const;
export const sizing = { touchTarget: 44, row: 56, buttonSmall: 40, buttonMedium: 48, buttonLarge: 56, iconSmall: 16, iconMedium: 20, iconLarge: 24 } as const;
export const radii = { input: 12, card: 16, sheet: 28, sm: 12, md: 16, lg: 16, xl: 28, pill: 999 } as const;
export const borderWidths = { hairline: 1, default: 1.5, focus: 2 } as const;
export const opacity = { disabled: 0.5, pressed: 0.78, muted: 0.64 } as const;
export const elevation = {
  none: { shadowOpacity: 0, elevation: 0 },
  low: { shadowColor: primitiveColors.ink[900], shadowOpacity: 0.06, shadowRadius: 5, elevation: 2 },
  medium: { shadowColor: primitiveColors.ink[900], shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 },
} as const;
export const motion = { fast: 150, normal: 200, slow: 250, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' } as const;
export const typography = {
  display: { fontSize: 34, lineHeight: 41, fontWeight: '700' as const },
  title1: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  title2: { fontSize: 22, lineHeight: 27, fontWeight: '700' as const },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
  /** Compatibility aliases for screens not yet migrated to the canonical scale. */
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  heading: { fontSize: 22, lineHeight: 27, fontWeight: '700' as const },
  label: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
  badge: { fontSize: 14, lineHeight: 18, fontWeight: '700' as const },
  selectTile: { fontSize: 15, lineHeight: 22, fontWeight: '600' as const },
  segment: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const },
  toastTitle: { fontSize: 14, lineHeight: 18, fontWeight: '600' as const },
} as const;

export const componentTypography = {
  badge: { fontSize: 14, lineHeight: 18, fontWeight: '700' as const },
  selectTileLabel: { fontSize: 15, lineHeight: 22, fontWeight: '600' as const },
  input: { fontSize: 17, lineHeight: 22, fontWeight: '400' as const },
  inputLarge: { fontSize: 20, lineHeight: 24, fontWeight: '400' as const },
} as const;

export type TypographyVariant = keyof typeof typography;
export type SemanticColor = keyof typeof semanticColors;
