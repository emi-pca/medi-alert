import { Pressable, StyleSheet } from 'react-native';
import { AppText, Icon, colors, opacity, sizing, spacing } from '@/design-system';

export type EmergencyCallLinkProps = {
  label: string;
  onPress: () => void;
};

/** Secondary way to reach the 123 line, for screens whose main action is another one. */
export function EmergencyCallLink({ label, onPress }: EmergencyCallLinkProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Icon name="call" size={sizing.iconMedium} color={colors.brand700} />
      <AppText variant="selectTile" style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: sizing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: { flexShrink: 1, color: colors.brand700 },
  pressed: { opacity: opacity.pressed },
});
