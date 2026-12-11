import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { colors, radii, sizing } from '../theme';

export function IconButton({
  children,
  onPress,
  accessibilityLabel,
  disabled = false,
}: PropsWithChildren<{ onPress?: () => void; accessibilityLabel: string; disabled?: boolean }>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.7 },
});
