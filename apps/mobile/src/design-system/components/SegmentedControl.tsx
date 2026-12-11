import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii } from "../theme";
export function SegmentedControl({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange?: (value: string) => void;
}) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onChange?.(option)}
          style={[styles.item, value === option && styles.active]}
        >
          <Text style={[styles.text, value === option && styles.activeText]}>
            {option}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#EDF2F5",
    borderRadius: radii.md,
    padding: 4,
  },
  item: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
  },
  active: {
    backgroundColor: colors.surface,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  text: { color: "#778A9D", fontSize: 15, fontWeight: "700" },
  activeText: { color: colors.text },
});
