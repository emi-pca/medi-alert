import { Pressable, StyleSheet, View } from "react-native";
export function Switch({
  checked,
  onChange,
  tone = "brand",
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
    width: 56,
    height: 32,
    borderRadius: 18,
    padding: 4,
    justifyContent: "center",
    backgroundColor: "#C8D3DD",
  },
  brand: { backgroundColor: "#2374B5" },
  ok: { backgroundColor: "#148761" },
  thumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: "#FFF" },
  thumbOn: { alignSelf: "flex-end" },
});
