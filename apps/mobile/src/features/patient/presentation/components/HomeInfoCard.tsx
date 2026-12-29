import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Icon, borderWidths, colors, opacity, radii, sizing, spacing, type IconName } from '@/design-system';

export type HomeInfoCardProps = {
  icon: IconName;
  title: string;
  description?: string;
  /** `filled` for the location and `outlined` for the medical profile, as in the reference. */
  variant: 'filled' | 'outlined';
  /** Offered when the data could not be loaded. */
  retry?: { accessibilityLabel: string; onPress: () => void };
};

/** One piece of data of the patient home, read as a single phrase by screen readers. */
export function HomeInfoCard({ icon, title, description, variant, retry }: HomeInfoCardProps) {
  return (
    <View style={[styles.card, styles[variant]]}>
      <Icon name={icon} size={sizing.iconMedium} color={colors.primaryAction} />
      <View accessible style={styles.copy}>
        <AppText variant="selectTile">{title}</AppText>
        {description ? <AppText variant="caption" tone="textSecondary">{description}</AppText> : null}
      </View>
      {retry ? (
        <Pressable accessibilityRole="button" accessibilityLabel={retry.accessibilityLabel} onPress={retry.onPress} style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
          <AppText variant="caption" tone="primaryAction">Reintentar</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: sizing.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.card,
    borderWidth: borderWidths.hairline,
  },
  filled: { backgroundColor: colors.surfaceMuted, borderColor: colors.surfaceMuted },
  outlined: { backgroundColor: colors.surface, borderColor: colors.border },
  copy: { flex: 1, gap: spacing.xs },
  retry: { minHeight: sizing.touchTarget, justifyContent: 'center' },
  pressed: { opacity: opacity.pressed },
});
