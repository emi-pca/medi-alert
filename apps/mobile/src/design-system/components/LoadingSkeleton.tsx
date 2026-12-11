import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radii, sizing, spacing } from '../theme';

export type LoadingSkeletonProps = Omit<ViewProps, 'accessibilityRole' | 'accessibilityLabel' | 'accessible'> & {
  width?: number | `${number}%`;
  height?: number;
  accessibilityLabel?: string;
  accessible?: boolean;
};

/** Decorative by default so a list of placeholders does not spam screen readers. */
export function LoadingSkeleton({ width = '100%', height = sizing.row, style, accessibilityLabel, accessible = false, ...props }: LoadingSkeletonProps) {
  return (
    <View
      {...props}
      accessible={accessible}
      accessibilityRole={accessible ? 'progressbar' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessible ? { busy: true } : undefined}
      style={[styles.base, { width, height }, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.surfaceMuted, borderRadius: radii.sm, marginBottom: spacing.sm },
});
