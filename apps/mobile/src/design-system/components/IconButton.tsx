import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import { Icon, type IconName } from './Icon';
import { colors, elevation, opacity, radii, sizing } from '../theme';

export type IconButtonVariant = 'plain' | 'soft' | 'surface' | 'brand';

export type IconButtonProps = Omit<PressableProps, 'children' | 'style' | 'accessibilityRole' | 'accessibilityLabel' | 'accessibilityState'> & {
  icon: IconName;
  /** Describes the action; the icon itself stays decorative. */
  accessibilityLabel: string;
  /** `surface` floats over maps and media; `soft` and `brand` sit on screen backgrounds; `plain` has no fill. */
  variant?: IconButtonVariant;
  disabled?: boolean;
};

const variantStyles = StyleSheet.create({
  plain: { backgroundColor: 'transparent' },
  soft: { backgroundColor: colors.surfaceMuted },
  surface: { backgroundColor: colors.surface, ...elevation.medium },
  brand: { backgroundColor: colors.secondaryAction },
});

const iconColors: Record<IconButtonVariant, string> = {
  plain: colors.text,
  soft: colors.text,
  surface: colors.text,
  brand: colors.primaryActionPressed,
};

export function IconButton({ icon, accessibilityLabel, variant = 'soft', disabled = false, ...props }: IconButtonProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [styles.button, variantStyles[variant], pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Icon name={icon} size={sizing.iconLarge} color={iconColors[variant]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: opacity.pressed },
  disabled: { opacity: opacity.disabled },
});
