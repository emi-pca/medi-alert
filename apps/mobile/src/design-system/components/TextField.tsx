import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radii, sizing, spacing } from '../theme';
export function TextField({
  label,
  hint,
  error,
  large,
  ...props
}: TextInputProps & {
  label: string;
  hint?: string;
  error?: string;
  large?: boolean;
}) {
  return (
    <View style={styles.wrap}>
      <AppText variant="body" style={styles.label}>{label}</AppText>
      <TextInput
        {...props}
        accessibilityLabel={props.accessibilityLabel ?? label}
        placeholderTextColor={colors.textSubtle}
        style={[styles.input, large && styles.large, error && styles.error]}
      />
      {(error || hint) && (
        <AppText variant="caption" tone={error ? 'error' : 'textMuted'} style={styles.helper}>
          {error || hint}
        </AppText>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: { marginBottom: spacing.xs },
  input: {
    minHeight: sizing.touchTarget,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 17,
    backgroundColor: colors.surface,
  },
  large: { minHeight: 96, fontSize: 20 },
  error: { borderColor: colors.error },
  helper: {},
});
