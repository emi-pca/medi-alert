import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "../theme";
export function SelectTile({
  icon,
  label,
  selected,
  onPress,
}: {
  icon?: React.ReactNode;
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.tile, selected && styles.selected]}
    >
      <View style={styles.icon}>{icon}</View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 88,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: "#D8E1E9",
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  selected: { borderColor: "#2374B5", backgroundColor: "#E9F3FB" },
  icon: { width: 34, alignItems: "center" },
  label: { flex: 1, color: colors.text, fontSize: 15, fontWeight: "600" },
});
