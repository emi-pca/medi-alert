import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Icon, borderWidths, colors, opacity, radii, sizing, spacing, type IconName } from '@/design-system';

export type HomeInfoCardProps = {
  icon: IconName;
  title: string;
  description?: string;
  /** `filled` for the location and `outlined` for the medical profile, as in the reference. */
  variant: 'filled' | 'outlined';
  /** What the person can do when the data is missing. */
  action?: { label: string; accessibilityLabel: string; onPress: () => void };
};

/** One piece of data of the patient home, read as a single phrase by screen readers. */
export function HomeInfoCard({ icon, title, description, variant, action }: HomeInfoCardProps) {
  return (
    <View style={[styles.card, styles[variant]]}>
      <Icon name={icon} size={sizing.iconMedium} color={colors.primaryAction} />
      <View accessible style={styles.copy}>
        <AppText variant="selectTile">{title}</AppText>
        {description ? <AppText variant="caption" tone="textSecondary">{description}</AppText> : null}
      </View>
      {action ? (
        <Pressable accessibilityRole="button" accessibilityLabel={action.accessibilityLabel} onPress={action.onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <AppText variant="caption" tone="primaryAction">{action.label}</AppText>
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
  action: { minHeight: sizing.touchTarget, justifyContent: 'center' },
  pressed: { opacity: opacity.pressed },
});
