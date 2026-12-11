import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TextField } from "@/design-system/components/TextField";
import { TopBar } from "@/design-system/components/TopBar";
import { colors, radii } from "@/design-system/theme";
import { Icon } from "@/design-system/components/Icon";

export default function SignupScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        <TopBar title="Crear cuenta" onBack={() => router.back()} backAccessibilityLabel="Volver" />
        <View style={styles.header}>
          <View style={styles.icon}>
            <Icon
              name="personAdd"
              size={32}
              color={colors.brand500}
            />
          </View>
          <Text style={styles.title}>Regístrate como paciente</Text>
          <Text style={styles.subtitle}>
            Usa tus datos para solicitar atención médica cuando la necesites.
          </Text>
        </View>
        <View style={styles.form}>
          <TextField
            label="Nombre completo"
            placeholder="Tu nombre y apellido"
            autoCapitalize="words"
          />
          <TextField
            label="Número de documento"
            placeholder="Ej. 1023456789"
            keyboardType="number-pad"
          />
          <TextField
            label="Celular"
            placeholder="Ej. 300 000 0000"
            keyboardType="phone-pad"
          />
          <TextField
            label="Correo electrónico"
            placeholder="nombre@correo.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextField
            label="Contraseña"
            placeholder="Crea una contraseña"
            secureTextEntry
          />
        </View>
        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          >
            <Text style={styles.buttonText}>Continuar</Text>
          </Pressable>
          <Text style={styles.legal}>
            Al continuar aceptas nuestros términos y condiciones.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  screen: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 20 },
  header: { marginTop: 28, marginBottom: 28 },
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
  form: { gap: 20 },
  footer: { marginTop: "auto", paddingTop: 32, alignItems: "stretch" },
  button: {
    height: 56,
    borderRadius: radii.card,
    backgroundColor: colors.brand500,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: colors.surface,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "600",
  },
  legal: {
    color: colors.ink500,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 12,
  },
  pressed: { opacity: 0.75 },
});
