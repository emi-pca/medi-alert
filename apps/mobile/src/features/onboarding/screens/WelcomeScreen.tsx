import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/design-system/theme";

export function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.hero}>
          <View style={styles.iconContainer}>
            <Ionicons name="shield-outline" size={36} color={colors.brand500} />

            <View style={styles.plus}>
              <Ionicons name="add" size={18} color={colors.brand500} />
            </View>
          </View>

          <Text style={styles.title}>
            Ayuda médica,{`\n`}
            cuando más la{`\n`}
            necesitas.
          </Text>

          <Text style={styles.description}>
            Solicita un paramédico con un toque{`\n`}y sigue su llegada en
            tiempo real.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/login")}
            style={({ pressed }) => [
              styles.loginButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.loginText}>Iniciar sesión</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/signup")}
            style={({ pressed }) => [
              styles.signupButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.signupText}>Crear cuenta con mi EPS</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.brand600,
  },

  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 28,
  },

  hero: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 52,
  },

  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 32,
  },

  plus: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    color: colors.surface,
    fontSize: 34,
    lineHeight: 37,
    fontWeight: "700",
    letterSpacing: -0.5,
  },

  description: {
    marginTop: 20,
    color: colors.brand50,
    fontSize: 16,
    lineHeight: 25,
    fontWeight: "400",
  },

  actions: {
    gap: 8,
  },

  loginButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },

  loginText: {
    color: colors.brand700,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "600",
  },

  signupButton: {
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },

  signupText: {
    color: colors.surface,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },

  pressed: {
    opacity: 0.75,
  },
});
