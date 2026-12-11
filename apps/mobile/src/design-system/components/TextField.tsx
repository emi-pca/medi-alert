import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { colors, radii, spacing } from "../theme";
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
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        placeholderTextColor="#95A5B5"
        style={[styles.input, large && styles.large, error && styles.error]}
      />
      {(error || hint) && (
        <Text style={[styles.helper, error && styles.errorText]}>
          {error || hint}
        </Text>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: { color: "#35495D", fontSize: 15, lineHeight: 20, fontWeight: "600" },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: "#D6E0E8",
    borderRadius: radii.input,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 17,
    backgroundColor: colors.surface,
  },
  large: { minHeight: 96, fontSize: 20 },
  error: { borderColor: "#E52B2B" },
  helper: { color: colors.textMuted, fontSize: 14 },
  errorText: { color: "#E52B2B" },
});
