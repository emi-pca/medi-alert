import { PropsWithChildren } from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { colors, radii, spacing } from "../theme";

export function Surface({
  children,
  style,
  ...props
}: PropsWithChildren<ViewProps>) {
  return (
    <View style={[styles.surface, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
