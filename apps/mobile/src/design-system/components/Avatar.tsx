import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, radii } from '../theme';
export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Avatar ${initials}`} style={[styles.base, styles[size]]}>
      <AppText variant={size === 'lg' ? 'title2' : 'caption'} style={[styles.text, styles[`${size}Text`]]}>{initials}</AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.secondaryAction,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
  },
  sm: { width: 32, height: 32 },
  md: { width: 44, height: 44 },
  lg: { width: 64, height: 64 },
  text: { color: colors.brand700, fontWeight: "700" },
  smText: { fontSize: 12 },
  mdText: { fontSize: 15 },
  lgText: { fontSize: 22 },
});
