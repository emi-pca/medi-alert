import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, radii, spacing } from "../theme";

type Variant =
  | "primary"
  | "sos"
  | "success"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";
type Size = "lg" | "md" | "sm";
type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  loading,
  disabled,
}: Props) {
  const filled = ["primary", "sos", "success"].includes(variant);
  const labelStyle = getLabelStyle(variant);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[size],
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={filled ? colors.surface : colors.primary} />
      ) : (
        <View style={styles.content}>
          {icon}
          {
            <Text
              style={[
                styles.label,
                labelStyle,
              ]}
            >
              {label}
            </Text>
          }
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  lg: { minHeight: 56, paddingHorizontal: spacing.xl },
  md: { minHeight: 48, paddingHorizontal: spacing.lg },
  sm: { minHeight: 40, paddingHorizontal: spacing.md },
  content: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  label: { fontSize: 16, fontWeight: "700" },
  light: { color: colors.surface },
  primary: { backgroundColor: "#2374B5" },
  sos: { backgroundColor: "#D52220" },
  success: { backgroundColor: "#148761" },
  secondary: { backgroundColor: "#EAF0F4" },
  outline: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: "#D5DFE8",
  },
  ghost: { backgroundColor: "transparent" },
  danger: { backgroundColor: "transparent" },
  secondaryText: { color: colors.text },
  outlineText: { color: colors.text },
  ghostText: { color: "#185B91" },
  dangerText: { color: "#C92020" },
  pressed: { opacity: 0.78 },
  disabled: { opacity: 0.55 },
});

function getLabelStyle(variant: Variant) {
  switch (variant) {
    case "primary":
    case "sos":
    case "success":
      return styles.light;
    case "secondary":
      return styles.secondaryText;
    case "outline":
      return styles.outlineText;
    case "ghost":
      return styles.ghostText;
    case "danger":
      return styles.dangerText;
  }
}
