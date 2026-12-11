import { Pressable, StyleSheet, View } from 'react-native';
import { colors, sizing } from '../theme';

export type SwitchProps = {
  checked: boolean;
  onChange?: (value: boolean) => void;
  tone?: 'brand' | 'ok';
  accessibilityLabel: string;
  disabled?: boolean;
};

export function Switch({ checked, onChange, tone = 'brand', accessibilityLabel, disabled = false }: SwitchProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => onChange?.(!checked)}
      style={[styles.track, checked && (tone === 'ok' ? styles.ok : styles.brand), disabled && styles.disabled]}
    >
      <View style={[styles.thumb, checked && styles.thumbOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 56, minHeight: sizing.touchTarget, borderRadius: 18, padding: 4, justifyContent: 'center', backgroundColor: colors.disabled },
  brand: { backgroundColor: colors.primaryAction },
  ok: { backgroundColor: colors.success },
  thumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.surface },
  thumbOn: { alignSelf: 'flex-end' },
  disabled: { opacity: 0.5 },
});
