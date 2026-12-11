import { StyleSheet, View } from "react-native";
import { AppText } from "@/design-system/components/AppText";
import { Surface } from "@/design-system/components/Surface";
import { colors, spacing } from "@/design-system/theme";
import type { HomeMetric } from "../../domain/models/HomeModels";

export function MetricCard({ metric }: { metric: HomeMetric }) {
  const accent =
    metric.tone === "success"
      ? colors.success
      : metric.tone === "warning"
        ? colors.warning
        : colors.primary;
  return (
    <Surface style={styles.card}>
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <AppText variant="label" style={styles.label}>
        {metric.label}
      </AppText>
      <AppText variant="heading">{metric.value}</AppText>
    </Surface>
  );
}
const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 108, padding: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, marginBottom: spacing.sm },
  label: { color: colors.textMuted, marginBottom: spacing.xs },
});
