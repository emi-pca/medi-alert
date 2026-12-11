import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radii } from "@/design-system/theme";

export default function RecoverCodeScreen() {
  const [code, setCode] = useState("");
  const [seconds, setSeconds] = useState(120);
  const [error, setError] = useState("");
  const expired = seconds === 0;
  useEffect(() => {
    if (expired) return;
    const timer = setInterval(
      () => setSeconds((value) => Math.max(value - 1, 0)),
      1000,
    );
    return () => clearInterval(timer);
  }, [expired]);
  const verify = () => {
    if (expired) return setError("El código expiró. Solicita uno nuevo.");
    if (code.length !== 6) return setError("Ingresa el código de 6 dígitos");
    router.replace("/new-password");
  };
  const resend = () => {
    setCode("");
    setError("");
    setSeconds(120);
  };
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={colors.ink900} />
        </Pressable>
        <View style={styles.content}>
          <View style={styles.icon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={36}
              color={colors.brand500}
            />
          </View>
          <Text style={styles.title}>Ingresa el código</Text>
          <Text style={styles.body}>
            Enviamos un código de verificación a tu correo registrado.
          </Text>
          <TextInput
            autoFocus
            value={code}
            onChangeText={(value) => {
              setCode(value.replace(/[^0-9]/g, "").slice(0, 6));
              setError("");
            }}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="000000"
            placeholderTextColor={colors.ink300}
            style={[styles.input, error && styles.inputError]}
          />
          <Text style={styles.timer}>
            {expired
              ? "Código expirado"
              : `El código vence en ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}
          </Text>
          {error && <Text style={styles.error}>{error}</Text>}
          {expired && (
            <Pressable onPress={resend} style={styles.resend}>
              <Text style={styles.resendText}>Reenviar código</Text>
            </Pressable>
          )}
        </View>
        <Pressable
          onPress={verify}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Verificar código</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  screen: { flex: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 32 },
  back: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { flex: 1, justifyContent: "center" },
  icon: {
    width: 64,
    height: 64,
    borderRadius: radii.card,
    backgroundColor: colors.brand50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  title: {
    color: colors.ink900,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    marginBottom: 12,
  },
  body: {
    color: colors.ink500,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 28,
  },
  input: {
    height: 56,
    borderWidth: 1.5,
    borderColor: colors.ink200,
    borderRadius: radii.input,
    paddingHorizontal: 16,
    color: colors.ink900,
    fontSize: 24,
    letterSpacing: 8,
  },
  inputError: { borderColor: colors.danger },
  timer: { color: colors.ink500, fontSize: 13, marginTop: 12 },
  error: { color: colors.danger, fontSize: 13, marginTop: 8 },
  resend: { minHeight: 44, justifyContent: "center" },
  resendText: { color: colors.brand700, fontSize: 15, fontWeight: "600" },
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
