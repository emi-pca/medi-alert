import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";
const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  Inicio: "home-outline",
  Historial: "time-outline",
  Cuenta: "person-outline",
  Emergencias: "medkit-outline",
  Perfil: "person-outline",
};
export function TabBar({
  options,
  active,
  onChange,
}: {
  options: string[];
  active: string;
  role?: "patient" | "paramedic";
  onChange?: (value: string) => void;
}) {
  return (
    <View style={styles.bar}>
      {options.map((item) => (
        <Pressable
          key={item}
          onPress={() => onChange?.(item)}
          style={styles.item}
        >
          <Ionicons
            name={icons[item] || "ellipse-outline"}
            size={25}
            color={active === item ? "#2374B5" : "#8E9EAD"}
          />
          <Text style={[styles.label, active === item && styles.active]}>
            {item}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: "#D7E1E9",
    borderRadius: 22,
    paddingVertical: 12,
  },
  item: { flex: 1, alignItems: "center", gap: 5 },
  label: { color: "#8E9EAD", fontSize: 13 },
  active: { color: "#2374B5", fontWeight: "700" },
});
