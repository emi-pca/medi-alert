import { StyleSheet, Text, View } from "react-native";
import { Button } from "./Button";
export function StateView({
  icon,
  title,
  description,
  primary,
  secondary,
  tone = "empty",
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  primary?: { label: string; onPress?: () => void };
  secondary?: { label: string; onPress?: () => void };
  tone?: "error" | "empty" | "success" | "loading";
}) {
  return (
    <View style={styles.view}>
      <View style={styles.icon}>{icon}</View>
      <Text style={styles.title}>{title}</Text>
      {description && <Text style={styles.description}>{description}</Text>}
      {primary && (
        <Button
          label={primary.label}
          onPress={primary.onPress}
          variant={tone === "error" ? "sos" : "primary"}
        />
      )}
      {secondary && (
        <Button
          label={secondary.label}
          onPress={secondary.onPress}
          variant="ghost"
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  view: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  icon: { minHeight: 48 },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#13283A",
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: "#6B7E90",
    textAlign: "center",
    marginBottom: 8,
  },
});
