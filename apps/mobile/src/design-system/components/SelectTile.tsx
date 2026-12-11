import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radii, spacing } from '../theme';
import { componentTypography } from '../tokens';
export function SelectTile({
  icon,
  label,
  selected,
  onPress,
}: {
  icon?: React.ReactNode;
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      style={[styles.tile, selected && styles.selected]}
    >
      <View style={styles.icon}>{icon}</View>
      <AppText variant="body" style={[componentTypography.selectTileLabel, styles.label]}>{label}</AppText>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 88,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  selected: { borderColor: colors.primaryAction, backgroundColor: colors.secondaryAction },
  icon: { width: 34, alignItems: "center" },
  label: { flex: 1 },
});
