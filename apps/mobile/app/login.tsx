import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SegmentedControl } from "@/design-system/components/SegmentedControl";
import { TextField } from "@/design-system/components/TextField";
import { colors, radii } from "@/design-system/theme";

export default function LoginScreen() {
  const [role, setRole] = useState("Paciente");
  const [documentType, setDocumentType] = useState("CC");
  const [documentNumber, setDocumentNumber] = useState("");
  const [password, setPassword] = useState("");
  const [documentError, setDocumentError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [typePickerVisible, setTypePickerVisible] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const patientDocumentTypes = ["CC", "TI", "CE", "PPT"];
  const isPatient = role === "Paciente";

  const handleRoleChange = (nextRole: string) => {
    setRole(nextRole);
    if (nextRole === "Paramédico") setDocumentType("CC");
    setDocumentError("");
  };

  const handleSubmit = () => {
    const cleanDocument = documentNumber.trim();
    const nextDocumentError =
      cleanDocument.length === 0
        ? "Ingresa tu número de documento"
        : cleanDocument.length < 6
          ? "Ingresa un documento válido"
          : "";
    const nextPasswordError =
      password.trim().length === 0
        ? "Ingresa tu contraseña"
        : password.length < 6
          ? "La contraseña debe tener mínimo 6 caracteres"
          : "";
    setDocumentError(nextDocumentError);
    setPasswordError(nextPasswordError);
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.icon}>
          <Ionicons name="shield-outline" size={26} color={colors.surface} />
          <Ionicons
            name="add"
            size={12}
            color={colors.surface}
            style={styles.plus}
          />
        </View>
        <Text style={styles.title}>Inicia sesión</Text>
        <Text style={styles.subtitle}>
          Usa el documento registrado en tu EPS.
        </Text>
        <SegmentedControl
          options={["Paciente", "Paramédico"]}
          value={role}
          onChange={handleRoleChange}
        />
        <View style={styles.documentRow}>
          <View style={styles.type}>
            <Text style={styles.label}>Tipo</Text>
            <Pressable
              disabled={!isPatient}
              onPress={() => setTypePickerVisible(true)}
              style={[styles.select, !isPatient && styles.disabledSelect]}
            >
              <Text style={styles.inputText}>{documentType}</Text>
              <Ionicons
                name={isPatient ? "chevron-down" : "lock-closed-outline"}
                size={20}
                color={colors.ink300}
              />
            </Pressable>
          </View>
          <View style={styles.number}>
            <TextField
              label="Número de documento"
              value={documentNumber}
              onChangeText={(value) => {
                setDocumentNumber(value.replace(/[^0-9]/g, ""));
                setDocumentError("");
              }}
              keyboardType="number-pad"
              error={documentError}
            />
          </View>
        </View>
        <View style={styles.password}>
          <TextField
            label="Contraseña"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setPasswordError("");
            }}
            secureTextEntry={!passwordVisible}
            error={passwordError}
          />
          <Pressable
            accessibilityLabel="Mostrar contraseña"
            onPress={() => setPasswordVisible((value) => !value)}
            style={[styles.eye, passwordError && styles.eyeWithError]}
          >
            <Ionicons
              name={passwordVisible ? "eye-outline" : "eye-off-outline"}
              size={24}
              color={colors.ink300}
            />
          </Pressable>
        </View>
        <Pressable onPress={() => router.push("/recover-password")}>
          <Text style={styles.forgot}>¿Olvidaste tu contraseña?</Text>
        </Pressable>
        <View style={styles.bottom}>
          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [styles.submit, pressed && styles.pressed]}
          >
            <Text style={styles.submitText}>Iniciar sesión</Text>
          </Pressable>
          <Pressable style={styles.face}>
            <Ionicons name="scan-outline" size={28} color={colors.brand700} />
            <Text style={styles.faceText}>Entrar con Face ID</Text>
          </Pressable>
        </View>
      </ScrollView>
      <Modal
        visible={typePickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setTypePickerVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setTypePickerVisible(false)}
        >
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Tipo de documento</Text>
            {patientDocumentTypes.map((type) => (
              <Pressable
                key={type}
                onPress={() => {
                  setDocumentType(type);
                  setTypePickerVisible(false);
                }}
                style={styles.option}
              >
                <Text style={styles.optionText}>{type}</Text>
                {documentType === type && (
                  <Ionicons
                    name="checkmark"
                    size={22}
                    color={colors.brand500}
                  />
                )}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  screen: {
    paddingHorizontal: 24,
    paddingTop: 44,
    paddingBottom: 32,
    flexGrow: 1,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.brand600,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  plus: { position: "absolute", top: 17, left: 17 },
  title: {
    color: colors.ink900,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    color: colors.ink500,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  documentRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 20,
    alignItems: "flex-start",
  },
  type: { width: 96, gap: 8 },
  number: { flex: 1 },
  label: {
    color: colors.ink700,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  select: {
    height: 52,
    borderWidth: 1.5,
    borderColor: colors.ink200,
    borderRadius: radii.input,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  disabledSelect: { backgroundColor: colors.ink50 },
  inputText: { color: colors.ink900, fontSize: 17 },
  password: { marginTop: 16, position: "relative" },
  eye: {
    position: "absolute",
    right: 8,
    bottom: 4,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  eyeWithError: { bottom: 28 },
  forgot: {
    color: colors.brand700,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    marginTop: 12,
  },
  bottom: { marginTop: "auto", paddingTop: 24, gap: 8 },
  submit: {
    height: 56,
    borderRadius: radii.card,
    backgroundColor: colors.brand500,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    color: colors.surface,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "600",
  },
  face: {
    minHeight: 48,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  faceText: {
    color: colors.brand700,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(11,27,43,0.35)",
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    padding: 24,
    paddingBottom: 36,
  },
  sheetTitle: {
    color: colors.ink900,
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
  },
  option: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.ink100,
  },
  optionText: { color: colors.ink700, fontSize: 17 },
  pressed: { opacity: 0.75 },
});
