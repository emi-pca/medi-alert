import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radii, sizing, spacing } from '../theme';

export function LoadingSkeleton({ width = '100%', height = sizing.row, style, ...props }: ViewProps & { width?: number | `${number}%`; height?: number }) {
  return <View {...props} accessibilityRole="progressbar" accessibilityLabel="Cargando" style={[styles.base, { width, height }, style]} />;
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.surfaceMuted, borderRadius: radii.sm, marginBottom: spacing.sm },
});
