import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Button,
  SegmentedControl,
  TextField,
  Toast,
  Icon,
  colors,
  radii,
  sizing,
  spacing,
  type ToastProps,
} from "@/design-system";
import { EmergencyCallFailedToast, EmergencyCallLink, useEmergencyCall } from "@/features/failures";
import type { AccessRole, AuthenticatedSession, DocumentType } from "../../application/models/AuthModels";
import type { SignInFailureReason } from "../../application/models/SignInError";
import type { AuthRepository } from "../../application/ports/AuthRepository";
import type { SignInState } from "../../application/state/SignInState";
import { useSignIn } from "../../application/useSignIn";

const roleOptions: Record<string, AccessRole> = {
  Paciente: "patient",
  Paramédico: "paramedic",
};
const roleNames: Record<AccessRole, string> = {
  patient: "paciente",
  paramedic: "paramédico",
};
const patientDocumentTypes: DocumentType[] = ["CC", "TI", "CE", "PPT"];

/** Failures shown under the document number, as in the Magic Patterns reference. */
function inlineMessage(reason: SignInFailureReason, role: AccessRole) {
  if (reason === "invalidCredentials") return "Documento o contraseña incorrectos";
  if (reason === "roleMismatch") return `Esta cuenta no es de ${roleNames[role]}. Revisa el rol seleccionado.`;
  if (reason === "roleNotSupported") return "Esta cuenta no tiene acceso a la app.";
  return "";
}

/** Failures that can be retried, shown as a toast with a retry action. */
const retryableMessages: Partial<Record<SignInFailureReason, { title: string; description: string }>> = {
  network: { title: "Sin conexión a internet", description: "Revisa tu conexión e inténtalo de nuevo." },
  server: { title: "El servidor no responde", description: "Inténtalo de nuevo en unos minutos." },
  unknown: { title: "No pudimos iniciar sesión", description: "Inténtalo de nuevo." },
};

function toastFor(state: SignInState, onRetry: () => void): ToastProps | undefined {
  if (state.status !== "error") return undefined;
  const message = retryableMessages[state.reason];
  return message && { tone: "error", ...message, action: { label: "Reintentar", onPress: onRetry } };
}

export type LoginScreenProps = {
  repository: AuthRepository;
  /** Receives the accepted session; the consumer starts it and navigates. */
  onSignedIn: (session: AuthenticatedSession) => void;
};

export default function LoginScreen({ repository, onSignedIn }: LoginScreenProps) {
  const { state, submit, retry, dismissError } = useSignIn(repository);
  const signedIn = state.status === "success" ? state.session : undefined;
  const insets = useSafeAreaInsets();
  const { call, failed: callFailed } = useEmergencyCall();
  const [role, setRole] = useState("Paciente");
  const [documentType, setDocumentType] = useState<DocumentType>("CC");
  const [documentNumber, setDocumentNumber] = useState("");
  const [password, setPassword] = useState("");
  const [documentError, setDocumentError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [typePickerVisible, setTypePickerVisible] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPatient = role === "Paciente";
  const accessRole = roleOptions[role];
  const submitting = state.status === "submitting";
  const failureMessage = state.status === "error" ? inlineMessage(state.reason, accessRole) : "";
  const toast = toastFor(state, () => void retry());

  useEffect(() => {
    if (signedIn) onSignedIn(signedIn);
  }, [signedIn, onSignedIn]);

  const handleRoleChange = (nextRole: string) => {
    setRole(nextRole);
    if (nextRole === "Paramédico") setDocumentType("CC");
    setDocumentError("");
    dismissError();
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
    if (nextDocumentError || nextPasswordError) return;

    void submit({
      role: accessRole,
      documentType,
      documentNumber: cleanDocument,
      password,
    });
  };
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.icon}>
          <Icon name="shield" size={26} color={colors.surface} />
          <Icon
            name="add"
            size={12}
            color={colors.surface}
            style={styles.plus}
          />
        </View>
        <Text style={styles.title}>Inicia sesión</Text>
        <Text style={styles.subtitle}>
          {isPatient
            ? "Usa el documento registrado en tu EPS."
            : "Usa el documento registrado en tu entidad."}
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
              accessibilityRole="button"
              accessibilityLabel={`Tipo de documento: ${documentType}`}
              accessibilityState={{ disabled: !isPatient }}
              disabled={!isPatient}
              onPress={() => setTypePickerVisible(true)}
              style={[styles.select, !isPatient && styles.disabledSelect]}
            >
              <Text style={styles.inputText}>{documentType}</Text>
              <Icon
                name={isPatient ? "chevronDown" : "lockClosed"}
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
                dismissError();
              }}
              keyboardType="number-pad"
              error={documentError || failureMessage}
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
              dismissError();
            }}
            secureTextEntry={!passwordVisible}
            error={passwordError}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
            onPress={() => setPasswordVisible((value) => !value)}
            style={[styles.eye, passwordError && styles.eyeWithError]}
          >
            <Icon
              name={passwordVisible ? "eye" : "eyeOff"}
              size={24}
              color={colors.ink300}
            />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push("/recover-password")}
          style={styles.forgotTarget}
        >
          <Text style={styles.forgot}>¿Olvidaste tu contraseña?</Text>
        </Pressable>
        <View style={styles.bottom}>
          <Button
            label="Iniciar sesión"
            size="lg"
            fullWidth
            loading={submitting}
            onPress={handleSubmit}
          />
          <Pressable accessibilityRole="button" style={styles.face}>
            <Icon name="scan" size={28} color={colors.brand700} />
            <Text style={styles.faceText}>Entrar con Face ID</Text>
          </Pressable>
          <EmergencyCallLink label="¿Tienes una emergencia? Llama al 123" onPress={() => void call()} />
        </View>
      </ScrollView>
      {toast && <Toast {...toast} style={[styles.toast, { top: insets.top + spacing.sm }]} />}
      {callFailed && !toast ? <EmergencyCallFailedToast /> : null}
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
                accessibilityRole="button"
                accessibilityLabel={type}
                accessibilityState={{ selected: documentType === type }}
                onPress={() => {
                  setDocumentType(type);
                  setTypePickerVisible(false);
                }}
                style={styles.option}
              >
                <Text style={styles.optionText}>{type}</Text>
                {documentType === type && (
                  <Icon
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
  forgotTarget: {
    alignSelf: "flex-start",
    minHeight: sizing.touchTarget,
    justifyContent: "center",
    marginTop: 2,
  },
  forgot: {
    color: colors.brand700,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
  bottom: { marginTop: "auto", paddingTop: 24, gap: 8 },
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
  toast: { position: "absolute", left: spacing.md, right: spacing.md },
});
