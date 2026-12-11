import { StyleSheet, Text, View } from "react-native";
import { radii } from "../theme";
export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <View style={[styles.base, styles[size]]}>
      <Text style={[styles.text, styles[`${size}Text`]]}>{initials}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  base: {
    backgroundColor: "#DCEAF4",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.pill,
  },
  sm: { width: 32, height: 32 },
  md: { width: 44, height: 44 },
  lg: { width: 64, height: 64 },
  text: { color: "#185B91", fontWeight: "800" },
  smText: { fontSize: 12 },
  mdText: { fontSize: 15 },
  lgText: { fontSize: 22 },
});
