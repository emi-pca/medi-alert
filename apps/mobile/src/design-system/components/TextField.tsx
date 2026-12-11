import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radii, sizing, spacing } from '../theme';
import { componentTypography } from '../tokens';
import { useFontFamily } from '../typography/FontProvider';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholderTextColor' | 'accessibilityLabel'> & {
  style?: TextInputProps['style'];
  placeholderTextColor?: string;
  accessibilityLabel?: string;
  label: string;
  hint?: string;
  error?: string;
  large?: boolean;
};

export function TextField({ label, hint, error, large, style, placeholderTextColor, accessibilityLabel, accessibilityHint, accessibilityState, ...props }: TextFieldProps) {
  const fontFamily = useFontFamily('400');
  return (
    <View style={styles.wrap}>
      <AppText variant="body" style={styles.label}>{label}</AppText>
      <TextInput
        {...props}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint ?? error ?? hint}
        accessibilityState={{ ...accessibilityState, disabled: props.editable === false }}
        placeholderTextColor={placeholderTextColor ?? colors.placeholder}
        style={[styles.input, componentTypography.input, { fontFamily }, large && componentTypography.inputLarge, error && styles.error, style]}
      />
      {(error || hint) && (
        <AppText accessibilityRole={error ? 'alert' : undefined} variant="caption" tone={error ? 'error' : 'textMuted'} style={styles.helper}>
          {error || hint}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: { marginBottom: spacing.xs },
  input: { minHeight: sizing.touchTarget, borderWidth: 1.5, borderColor: colors.borderStrong, borderRadius: radii.input, paddingHorizontal: spacing.md, color: colors.text, backgroundColor: colors.surface },
  error: { borderColor: colors.error },
  helper: {},
});
