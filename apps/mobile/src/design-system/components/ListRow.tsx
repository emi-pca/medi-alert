import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../theme";
export function ListRow({
  icon,
  label,
  description,
  trailing,
  onPress,
}: {
  icon?: React.ReactNode;
  label: string;
  description?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.icon}>{icon}</View>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {description && <Text style={styles.description}>{description}</Text>}
      </View>
      {trailing || <Text style={styles.arrow}>›</Text>}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#EDF2F5",
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1 },
  label: { color: colors.text, fontSize: 16, fontWeight: "700" },
  description: { color: colors.textMuted, fontSize: 14, marginTop: 3 },
  arrow: { color: "#A9B7C4", fontSize: 30, fontWeight: "300" },
});
