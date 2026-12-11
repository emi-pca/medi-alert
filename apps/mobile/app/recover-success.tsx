import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radii } from "@/design-system/theme";

export default function RecoverSuccessScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.screen}>
        <Pressable onPress={() => router.back()} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={colors.ink900} />
        </Pressable>
        <View style={styles.content}>
          <View style={styles.icon}>
            <Ionicons name="mail-outline" size={38} color={colors.brand500} />
          </View>
          <Text style={styles.title}>Te enviamos las instrucciones</Text>
          <Text style={styles.body}>
            Revisa tu correo electrónico. Enviamos las instrucciones para
            recuperar tu contraseña a:
          </Text>
          <Text style={styles.email}>c•••••@correo.com</Text>
          <Text style={styles.note}>
            Si no lo encuentras, revisa también tu carpeta de spam.
          </Text>
        </View>
        <Pressable
          onPress={() => router.replace("/login")}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Volver a iniciar sesión</Text>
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
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  icon: {
    width: 72,
    height: 72,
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
    textAlign: "center",
    marginBottom: 16,
  },
  body: {
    color: colors.ink500,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  email: {
    color: colors.ink900,
    fontSize: 17,
    fontWeight: "700",
    marginTop: 12,
  },
  note: {
    color: colors.ink500,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 20,
  },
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
