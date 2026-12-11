import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { colors, radii, sizing, spacing } from '../theme';

const icons: Record<string, IconName> = {
  Inicio: 'home', Historial: 'time', Cuenta: 'person', Emergencias: 'medical', Perfil: 'person',
};

export function TabBar({ options, active, onChange }: { options: string[]; active: string; role?: 'patient' | 'paramedic'; onChange?: (value: string) => void }) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {options.map((item) => {
        const selected = active === item;
        return (
          <Pressable key={item} accessibilityRole="tab" accessibilityLabel={item} accessibilityState={{ selected }} onPress={() => onChange?.(item)} style={styles.item}>
            <Icon name={icons[item] ?? 'list'} size={sizing.iconLarge} color={selected ? colors.primaryAction : colors.textSubtle} />
            <AppText variant="caption" tone={selected ? 'primaryAction' : 'textSubtle'}>{item}</AppText>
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
