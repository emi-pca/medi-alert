import { StyleSheet, Text, View } from "react-native";
import { radii, spacing } from "../theme";

type Tone = "brand" | "sos" | "warn" | "ok" | "ink";
export function Badge({ label, tone = "ink" }: { label: string; tone?: Tone }) {
  return (
    <View style={[styles.base, styles[tone]]}>
      <View style={[styles.dot, styles[`${tone}Dot`]]} />
      <Text style={[styles.text, styles[`${tone}Text`]]}>{label}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { fontSize: 14, fontWeight: "700" },
  brand: { backgroundColor: "#E9F3FB" },
  sos: { backgroundColor: "#FDEBEC" },
  warn: { backgroundColor: "#FFF3DC" },
  ok: { backgroundColor: "#E5F5EF" },
  ink: { backgroundColor: "#EDF1F4" },
  brandDot: { backgroundColor: "#2374B5" },
  sosDot: { backgroundColor: "#D52220" },
  warnDot: { backgroundColor: "#B66A00" },
  okDot: { backgroundColor: "#148761" },
  inkDot: { backgroundColor: "#66788A" },
  brandText: { color: "#185B91" },
  sosText: { color: "#B21D1D" },
  warnText: { color: "#A75D00" },
  okText: { color: "#0B6E4C" },
  inkText: { color: "#3E5265" },
});
