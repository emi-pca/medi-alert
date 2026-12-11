import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { colors, radii, sizing, spacing } from '../theme';

export type TabBarItem = { id: string; label: string; icon: IconName };
export type TabBarProps = { items: TabBarItem[]; selectedId: string; onSelect?: (id: string) => void };

export function TabBar({ items, selectedId, onSelect }: TabBarProps) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {items.map((item) => {
        const selected = selectedId === item.id;
        return (
          <Pressable key={item.id} accessibilityRole="tab" accessibilityLabel={item.label} accessibilityState={{ selected }} onPress={() => onSelect?.(item.id)} style={styles.item}>
            <Icon name={item.icon} size={sizing.iconLarge} color={selected ? colors.primaryAction : colors.tabInactive} />
            <AppText variant="caption" tone={selected ? 'primaryAction' : 'tabInactive'}>{item.label}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radii.xl, paddingVertical: spacing.sm },
  item: { flex: 1, minHeight: sizing.touchTarget, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
});
