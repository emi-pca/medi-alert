import { AppText } from "@/design-system/components/AppText";
import { colors } from "@/design-system/theme";
import { SafeAreaView, StyleSheet } from "react-native";

export default function CreateScreen() {
    return (
        <SafeAreaView style={styles.screen}>
            <AppText variant="title">Crear nuevo</AppText>
            <AppText style={styles.copy}>
                Esta vista queda preparada para implementar el siguiente flujo del
                prototipo.
            </AppText>
        </SafeAreaView>
    );
}
const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background, padding: 24 },
    copy: { marginTop: 12, color: colors.textMuted },
});
