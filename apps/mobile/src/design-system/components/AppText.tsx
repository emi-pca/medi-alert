import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, typography, type SemanticColor, type TypographyVariant } from '../theme';

type AppTextProps = PropsWithChildren<TextProps & {
  variant?: TypographyVariant;
  tone?: SemanticColor;
}>;

export function AppText({ variant = 'body', tone = 'text', children, style, ...props }: AppTextProps) {
  const fontFamily = typography[variant].fontWeight === '400'
    ? 'Inter_400Regular'
    : typography[variant].fontWeight === '500'
      ? 'Inter_500Medium'
      : typography[variant].fontWeight === '600'
        ? 'Inter_600SemiBold'
        : 'Inter_700Bold';

  return (
    <Text {...props} style={[styles.base, typography[variant], { color: colors[tone], fontFamily }, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ base: {} });
