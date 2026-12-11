import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radii, spacing } from '../theme';

type Tone = "brand" | "sos" | "warn" | "ok" | "ink";
export function Badge({ label, tone = "ink" }: { label: string; tone?: Tone }) {
  return (
    <View style={[styles.base, styles[tone]]}>
      <View style={[styles.dot, styles[`${tone}Dot`]]} />
      <AppText variant="caption" style={[styles.text, styles[`${tone}Text`]]}>{label}</AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { fontSize: 14, fontWeight: "700" },
  brand: { backgroundColor: colors.secondaryAction },
  sos: { backgroundColor: colors.sos50 },
  warn: { backgroundColor: colors.warn50 },
  ok: { backgroundColor: colors.ok50 },
  ink: { backgroundColor: colors.surfaceMuted },
  brandDot: { backgroundColor: colors.primaryAction },
  sosDot: { backgroundColor: colors.emergency },
  warnDot: { backgroundColor: colors.warning },
  okDot: { backgroundColor: colors.success },
  inkDot: { backgroundColor: colors.textMuted },
  brandText: { color: colors.brand700 },
  sosText: { color: colors.sos700 },
  warnText: { color: colors.warning },
  okText: { color: colors.ok700 },
  inkText: { color: colors.ink700 },
});
