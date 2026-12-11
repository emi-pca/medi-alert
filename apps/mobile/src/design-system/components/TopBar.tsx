import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../theme";
export function TopBar({
  title,
  onBack,
  large,
  right,
}: {
  title: string;
  onBack?: () => void;
  large?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.bar}>
      {onBack && (
        <Pressable onPress={onBack} accessibilityLabel="Volver">
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </Pressable>
      )}
      <Text style={[styles.title, large && styles.large]}>{title}</Text>
      <View style={styles.right}>{right}</View>
    </View>
  );
}
const styles = StyleSheet.create({
  bar: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  title: { flex: 1, color: colors.text, fontSize: 18, fontWeight: "700" },
  large: { fontSize: 28 },
  right: { minWidth: 24, alignItems: "flex-end" },
});
