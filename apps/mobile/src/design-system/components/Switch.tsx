import { Pressable, StyleSheet, View } from 'react-native';
import { colors, sizing } from '../theme';
export function Switch({
  checked,
  onChange,
  tone = 'brand',
}: {
  checked: boolean;
  onChange?: (value: boolean) => void;
  tone?: "brand" | "ok";
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      onPress={() => onChange?.(!checked)}
      style={[
        styles.track,
        checked && (tone === "ok" ? styles.ok : styles.brand),
      ]}
    >
      <View style={[styles.thumb, checked && styles.thumbOn]} />
    </Pressable>
  );
}
const styles = StyleSheet.create({
  track: {
    minWidth: 56,
    minHeight: sizing.touchTarget,
    height: 32,
    borderRadius: 18,
    padding: 4,
    justifyContent: "center",
    backgroundColor: colors.disabled,
  },
  brand: { backgroundColor: colors.primaryAction },
  ok: { backgroundColor: colors.success },
  thumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.surface },
  thumbOn: { alignSelf: "flex-end" },
});
