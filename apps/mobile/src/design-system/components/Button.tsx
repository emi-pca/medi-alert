import { ActivityIndicator, Pressable, StyleSheet, View, type Insets, type PressableProps, type PressableStateCallbackType } from 'react-native';
import { useState } from 'react';
import { AppText } from './AppText';
import { colors, opacity, radii, sizing, spacing } from '../theme';

export type ButtonVariant = 'primary' | 'sos' | 'success' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';
export type ButtonProps = Omit<PressableProps, 'children' | 'onPress' | 'style' | 'accessibilityState'> & {
  label: string;
  onPress?: PressableProps['onPress'];
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  /** Preserved for compatibility with the initial component API. */
  icon?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityState?: PressableProps['accessibilityState'];
  style?: PressableProps['style'];
};

export function Button({
  label, onPress, variant = 'primary', size = 'md', leadingIcon, trailingIcon, icon,
  loading = false, disabled = false, fullWidth = false, accessibilityLabel, accessibilityState, style, onFocus, onBlur, hitSlop, ...props
}: ButtonProps) {
  const isFilled = variant === 'primary' || variant === 'sos' || variant === 'success';
  const startIcon = leadingIcon ?? icon;
  const isDisabled = disabled || loading;
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ ...accessibilityState, disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={minimumHitSlop(hitSlop, size === 'sm' ? 2 : 0)}
      onPress={onPress}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      style={(state: PressableStateCallbackType) => [
        styles.base, styles[size], styles[variant], fullWidth && styles.fullWidth,
        state.pressed && styles.pressed, focused && styles.focused, isDisabled && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? <ActivityIndicator color={isFilled ? colors.surface : colors.primaryAction} /> : (
        <View style={styles.content}>
          {startIcon}
          <AppText variant="headline" tone={isFilled ? 'surface' : variant === 'danger' ? 'error' : 'text'}>
            {label}
          </AppText>
          {trailingIcon}
        </View>
      )}
    </Pressable>
  );
}

function minimumHitSlop(hitSlop: PressableProps['hitSlop'], minimum: number): PressableProps['hitSlop'] {
  if (minimum === 0) return hitSlop;
  if (typeof hitSlop === 'number') return Math.max(hitSlop, minimum);
  if (!hitSlop) return minimum;
  return Object.fromEntries(
    (['top', 'right', 'bottom', 'left'] as const).map((side) => [side, Math.max(hitSlop[side] ?? 0, minimum)]),
  ) as Insets;
}

const styles = StyleSheet.create({
  base: { minWidth: sizing.touchTarget, borderRadius: radii.lg, alignItems: 'center', justifyContent: 'center' },
  lg: { minHeight: sizing.buttonLarge, paddingHorizontal: spacing.xl },
  md: { minHeight: sizing.buttonMedium, paddingHorizontal: spacing.lg },
  sm: { minHeight: sizing.buttonSmall, paddingHorizontal: spacing.md },
  fullWidth: { alignSelf: 'stretch' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  primary: { backgroundColor: colors.primaryAction },
  sos: { backgroundColor: colors.emergency },
  success: { backgroundColor: colors.success },
  secondary: { backgroundColor: colors.secondaryAction },
  outline: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.borderStrong },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: 'transparent' },
  pressed: { opacity: opacity.pressed },
  focused: { borderWidth: 2, borderColor: colors.focus },
  disabled: { opacity: opacity.disabled },
});
