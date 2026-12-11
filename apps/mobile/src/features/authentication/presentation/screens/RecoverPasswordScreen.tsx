import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SegmentedControl } from "@/design-system/components/SegmentedControl";
import { TextField } from "@/design-system/components/TextField";
import { TopBar } from "@/design-system/components/TopBar";
import { colors, radii } from "@/design-system/theme";
import { Icon } from "@/design-system/components/Icon";

export default function RecoverPasswordScreen() {
  const [role, setRole] = useState("Paciente");
  const [document, setDocument] = useState("");
  const [error, setError] = useState("");
  const isPatient = role === "Paciente";

  const submit = () => {
    if (document.trim().length < 6) {
      setError(
        document.trim()
          ? "Ingresa un documento válido"
          : "Ingresa tu número de documento",
      );
      return;
    }
    setError("");
    router.push("/recover-code");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        <TopBar title="Recuperar contraseña" onBack={() => router.back()} backAccessibilityLabel="Volver" />
        <View style={styles.header}>
          <View style={styles.icon}>
            <Icon
              name="lockOpen"
              size={30}
              color={colors.brand500}
            />
          </View>
          <Text style={styles.title}>Recupera tu contraseña</Text>
          <Text style={styles.subtitle}>
            Te enviaremos instrucciones al medio de contacto registrado en tu
            EPS.
          </Text>
        </View>
        <SegmentedControl
          options={["Paciente", "Paramédico"]}
          value={role}
          onChange={setRole}
        />
        <View style={styles.form}>
          <TextField
            label={isPatient ? "Número de documento" : "Cédula"}
            value={document}
            onChangeText={(value) => {
              setDocument(value.replace(/[^0-9]/g, ""));
              setError("");
            }}
            keyboardType="number-pad"
            placeholder="Ingresa tu documento"
            error={error}
          />
        </View>
        <View style={styles.footer}>
          <Pressable
            onPress={submit}
            style={({ pressed }) => [styles.submit, pressed && styles.pressed]}
          >
            <Text style={styles.submitText}>Enviar instrucciones</Text>
          </Pressable>
          <Pressable onPress={() => router.back()} style={styles.cancel}>
            <Text style={styles.cancelText}>Volver a iniciar sesión</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  screen: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32 },
  header: { marginTop: 32, marginBottom: 28 },
  icon: {
    width: 64,
    height: 64,
    borderRadius: radii.card,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    color: colors.ink900,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    marginBottom: 10,
  },
  subtitle: { color: colors.ink500, fontSize: 15, lineHeight: 22 },
  form: { marginTop: 28 },
  footer: { marginTop: "auto", paddingTop: 32, gap: 8 },
  submit: {
    height: 56,
    borderRadius: radii.card,
    backgroundColor: colors.brand500,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: { color: colors.surface, fontSize: 17, fontWeight: "600" },
  cancel: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  cancelText: { color: colors.brand700, fontSize: 15, fontWeight: "600" },
  pressed: { opacity: 0.75 },
});
