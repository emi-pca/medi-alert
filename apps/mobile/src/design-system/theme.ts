export const colors = {
  brand50: '#EAF3FB', brand100: '#D3E6F7', brand500: '#217BC3', brand600: '#1A69AB', brand700: '#145589', brand900: '#0B3558',
  sos50: '#FDEDEC', sos100: '#FAD4D3', sos500: '#E0312B', sos600: '#C8231E', sos700: '#A11A16',
  ok50: '#E7F5EE', ok600: '#12805C', ok700: '#0D6649',
  warn50: '#FFF4E0', warn600: '#A35500',
  ink900: '#0B1B2B', ink700: '#334456', ink500: '#617285', ink300: '#B8C2CC', ink200: '#DCE2E8', ink100: '#EDF1F4', ink50: '#F6F8FA',
  background: '#F6F8FA', surface: '#FFFFFF', surfaceMuted: '#EDF1F4', text: '#0B1B2B', textMuted: '#617285', primary: '#217BC3', primarySoft: '#EAF3FB', border: '#DCE2E8', success: '#12805C', warning: '#A35500', danger: '#E0312B',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 } as const;
export const radii = { input: 12, card: 16, sheet: 28, pill: 999, sm: 12, md: 16, lg: 16 } as const;
export const layout = { screenPadding: 20 } as const;
export const motion = { fast: 150, normal: 200, slow: 250, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' } as const;
export const interaction = {
  minTouchTarget: 44,
  rowHeight: 56,
  buttonHeight: 48,
  primaryButtonHeight: 56,
  sosSize: 212,
} as const;
export const typography = {
  display: { fontSize: 34, lineHeight: 41, fontWeight: '700' as const },
  title1: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  title2: { fontSize: 22, lineHeight: 27, fontWeight: '700' as const },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  heading: { fontSize: 22, lineHeight: 27, fontWeight: '700' as const },
  label: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
};
