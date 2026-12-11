import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { sizing, spacing } from '../theme';

type TopBarWithoutBack = {
  title: string;
  titleNumberOfLines?: number;
  large?: boolean;
  right?: React.ReactNode;
};

export type TopBarProps = TopBarWithoutBack & (
  | { onBack: () => void; backAccessibilityLabel: string }
  | { onBack?: never; backAccessibilityLabel?: never }
);

export function TopBar({ title, onBack, backAccessibilityLabel, titleNumberOfLines = 2, large, right }: TopBarProps) {
  return (
    <View style={styles.bar}>
      {onBack && (
        <Pressable accessibilityRole="button" accessibilityLabel={backAccessibilityLabel} hitSlop={spacing.sm} onPress={onBack} style={styles.back}>
          <Icon name="back" size={sizing.iconLarge} />
        </Pressable>
      )}
      <AppText numberOfLines={titleNumberOfLines} ellipsizeMode="tail" variant={large ? 'title1' : 'headline'} style={styles.title}>{title}</AppText>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: sizing.row, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  back: { minWidth: sizing.touchTarget, minHeight: sizing.touchTarget, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
  right: { minWidth: sizing.iconLarge, alignItems: 'flex-end', marginLeft: 'auto' },
});
