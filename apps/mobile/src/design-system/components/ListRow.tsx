import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { colors, radii, sizing, spacing } from '../theme';
export function ListRow({
  icon,
  label,
  description,
  trailing,
  onPress,
}: {
  icon?: React.ReactNode;
  label: string;
  description?: string;
  trailing?: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} style={styles.row}>
      <View style={styles.icon}>{icon}</View>
      <View style={styles.copy}>
        <AppText variant="headline">{label}</AppText>
        {description && <AppText variant="caption" tone="textMuted" style={styles.description}>{description}</AppText>}
      </View>
      {trailing || <Icon name="chevronForward" accessibilityLabel={onPress ? label : undefined} color={colors.textSubtle} />}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: {
    minHeight: sizing.row,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  icon: {
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1 },
  description: { marginTop: 3 },
});
