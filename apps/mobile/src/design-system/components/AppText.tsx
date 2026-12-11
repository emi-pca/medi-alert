import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, typography, type SemanticColor, type TypographyVariant } from '../theme';
import { useFontFamily } from '../typography/FontProvider';

export type AppTextProps = PropsWithChildren<TextProps & {
  variant?: TypographyVariant;
  tone?: SemanticColor;
}>;

export function AppText({ variant = 'body', tone = 'text', children, style, ...props }: AppTextProps) {
  const fontFamily = useFontFamily(typography[variant].fontWeight);

  return (
    <Text {...props} style={[styles.base, typography[variant], { color: colors[tone], fontFamily }, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({ base: {} });
