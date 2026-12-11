import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TextField } from "@/design-system/components/TextField";
import { colors, radii } from "@/design-system/theme";

export default function NewPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    if (password.length < 8)
      return setError("La contraseña debe tener mínimo 8 caracteres");
    if (password !== confirmation)
      return setError("Las contraseñas no coinciden");
    router.replace("/login");
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.screen}>
        <Text style={styles.title}>Crea una nueva contraseña</Text>
        <Text style={styles.body}>
          Usa una contraseña segura para proteger tu cuenta.
        </Text>
        <View style={styles.form}>
          <TextField
            label="Nueva contraseña"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setError("");
            }}
            secureTextEntry
          />
          <TextField
            label="Repite la contraseña"
            value={confirmation}
            onChangeText={(value) => {
              setConfirmation(value);
              setError("");
            }}
            secureTextEntry
            error={error}
          />
        </View>
        <View style={styles.footer}>
          <Pressable
            onPress={submit}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>Guardar contraseña</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  screen: { flexGrow: 1, padding: 24, paddingTop: 64 },
  title: {
    color: colors.ink900,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    marginBottom: 12,
  },
  body: { color: colors.ink500, fontSize: 15, lineHeight: 22 },
  form: { gap: 20, marginTop: 32 },
  footer: { marginTop: "auto", paddingTop: 32 },
  button: {
    height: 56,
    borderRadius: radii.card,
    backgroundColor: colors.brand500,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: colors.surface, fontSize: 17, fontWeight: "600" },
  pressed: { opacity: 0.75 },
});
