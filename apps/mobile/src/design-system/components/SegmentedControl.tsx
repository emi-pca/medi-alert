import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, elevation, radii, sizing } from '../theme';
export function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange?: (value: string) => void;
}) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onChange?.(option)}
          accessibilityRole="tab"
          accessibilityLabel={option}
          accessibilityState={{ selected: value === option }}
          style={[styles.item, value === option && styles.active]}
        >
          <AppText variant="caption" style={[styles.text, value === option && styles.activeText]}>
            {option}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    padding: 4,
  },
  item: {
    flex: 1,
    minHeight: sizing.buttonMedium,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
  },
  active: {
    backgroundColor: colors.surface,
    ...elevation.low,
  },
  text: { color: colors.textMuted, fontWeight: "600" },
  activeText: { color: colors.text },
});
