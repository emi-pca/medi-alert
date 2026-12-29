import { Pressable, StyleSheet, View, type PressableProps, type PressableStateCallbackType } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { colors, interaction, opacity, radii, spacing } from '../theme';

export type SosButtonProps = Omit<PressableProps, 'children' | 'style' | 'disabled' | 'accessibilityRole' | 'accessibilityLabel' | 'accessibilityState'> & {
  /** Short word in large type, supplied by the consuming feature. */
  label: string;
  /** What pressing it does. */
  caption: string;
};

/** Measures from the Magic Patterns reference. */
const HALO = 14;
const ICON_SIZE = 36;

/**
 * Round button to ask for help, the main action of the patient home. It cannot
 * be disabled: asking for help must always be possible. Use it once per screen.
 */
export function SosButton({ label, caption, ...props }: SosButtonProps) {
  return (
    <View testID="sos-button" style={styles.halo}>
      <Pressable
        {...props}
        accessibilityRole="button"
        accessibilityLabel={`${label}. ${caption}`}
        style={({ pressed }: PressableStateCallbackType) => [styles.button, pressed && styles.pressed]}
      >
        <Icon name="siren" size={ICON_SIZE} color={colors.surface} />
        <AppText variant="display" tone="surface">{label}</AppText>
        <AppText variant="headline" tone="surface" style={styles.caption}>{caption}</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  halo: { alignSelf: 'center', padding: HALO, borderRadius: radii.pill, backgroundColor: colors.sos50 },
  button: {
    width: interaction.sosSize,
    minHeight: interaction.sosSize,
    padding: spacing.lg,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.sos600,
  },
  caption: { textAlign: 'center' },
  pressed: { opacity: opacity.pressed },
});
