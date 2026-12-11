import { PropsWithChildren } from "react";
import { Pressable, StyleSheet } from "react-native";
import { colors, radii } from "../theme";

export function IconButton({
  children,
  onPress,
  accessibilityLabel,
}: PropsWithChildren<{ onPress?: () => void; accessibilityLabel: string }>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
});
