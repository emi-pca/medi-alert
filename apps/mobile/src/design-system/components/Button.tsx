import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import { AppText } from './AppText';
import { colors, opacity, radii, sizing, spacing } from '../theme';

export type ButtonVariant = 'primary' | 'sos' | 'success' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';
type ButtonProps = Omit<PressableProps, 'children' | 'onPress'> & {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  /** Preserved for compatibility with the initial component API. */
  icon?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
};

export function Button({
  label, onPress, variant = 'primary', size = 'md', leadingIcon, trailingIcon, icon,
  loading = false, disabled = false, fullWidth = false, accessibilityLabel, ...props
}: ButtonProps) {
  const isFilled = variant === 'primary' || variant === 'sos' || variant === 'success';
  const startIcon = leadingIcon ?? icon;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base, styles[size], styles[variant], fullWidth && styles.fullWidth,
        pressed && styles.pressed, isDisabled && styles.disabled,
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
  disabled: { opacity: opacity.disabled },
});
