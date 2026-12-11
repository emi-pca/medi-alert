import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { sizing, spacing } from '../theme';

export function TopBar({ title, onBack, large, right }: { title: string; onBack?: () => void; large?: boolean; right?: React.ReactNode }) {
  return (
    <View style={styles.bar}>
      {onBack && (
        <Pressable accessibilityRole="button" accessibilityLabel="Volver" hitSlop={spacing.sm} onPress={onBack} style={styles.back}>
          <Icon name="back" size={sizing.iconLarge} />
        </Pressable>
      )}
      <AppText variant={large ? 'title1' : 'headline'}>{title}</AppText>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: sizing.row, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  back: { minWidth: sizing.touchTarget, minHeight: sizing.touchTarget, alignItems: 'center', justifyContent: 'center' },
  right: { minWidth: sizing.iconLarge, alignItems: 'flex-end', marginLeft: 'auto' },
});
