import { PropsWithChildren } from "react";
import { StyleSheet, Text, TextProps } from "react-native";
import { colors, typography } from "../theme";

type Variant = keyof typeof typography;
export function AppText({
  variant = "body",
  children,
  style,
  ...props
}: PropsWithChildren<TextProps & { variant?: Variant }>) {
  return (
    <Text style={[styles.base, typography[variant], style]} {...props}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ base: { color: colors.text } });
