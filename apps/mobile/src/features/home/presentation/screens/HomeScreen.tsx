import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText, Icon, IconButton, Surface, StateView, colors, radii, spacing } from "@/design-system";
import { MetricCard } from "../components/MetricCard";
import type { HomeRepository } from "../../application/ports/HomeRepository";
import { useHome } from "../../application/useHome";

export function HomeScreen({ repository }: { repository: HomeRepository }) {
  const { metrics, actions, loading, status, error, refresh } = useHome(repository);
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} />
        }
      >
        <View style={styles.header}>
          <View>
            <AppText variant="label" style={styles.eyebrow}>
              BIENVENIDO
            </AppText>
            <AppText variant="title">Tu resumen</AppText>
          </View>
          <IconButton accessibilityLabel="Abrir notificaciones">
            <Icon name="notifications" size={21} />
          </IconButton>
        </View>
        <Surface style={styles.hero}>
          <View style={styles.heroText}>
            <AppText variant="heading" style={styles.heroTitle}>
              Todo bajo control
            </AppText>
            <AppText style={styles.heroBody}>
              Consulta tu actividad y continúa donde lo dejaste.
            </AppText>
          </View>
          <Icon name="sparkles" size={44} color={colors.primaryAction} />
        </Surface>
        <AppText variant="heading" style={styles.sectionTitle}>
          Resumen
        </AppText>
        <View style={styles.metrics}>
          {loading && metrics.length === 0 ? (
            <ActivityIndicator color={colors.primary} />
          ) : status === "error" && error && metrics.length === 0 ? (
            <StateView
              title="No pudimos cargar tu resumen"
              description="Intenta nuevamente en unos momentos."
              tone="error"
              primary={{ label: "Reintentar", onPress: refresh }}
            />
          ) : status === "success" && metrics.length === 0 ? (
            <StateView
              title="Aún no tienes actividad"
              description="Cuando tengas actividad, aparecerá aquí."
            />
          ) : (
            metrics.map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))
          )}
        </View>
        {status === "error" && error && metrics.length > 0 && (
          <StateView
            title="No pudimos actualizar el resumen"
            description="Mostramos los datos anteriores. Puedes intentar nuevamente."
            tone="error"
            primary={{ label: "Reintentar", onPress: refresh }}
          />
        )}
        <AppText variant="heading" style={styles.sectionTitle}>
          Acciones rápidas
        </AppText>
        <View style={styles.actionGroup}>
          {actions.map((action) => (
            <Pressable
              key={action.id}
              onPress={() => action.id === "create" && router.push("/create")}
              style={({ pressed }) => [
                styles.action,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.actionIcon}>
                <Icon
                  name={
                    action.icon === "plus"
                      ? "add"
                      : action.icon === "list"
                        ? "list"
                        : "chart"
                  }
                  size={20}
                  color={colors.primaryAction}
                />
              </View>
              <AppText variant="label">{action.label}</AppText>
              <Icon name="chevronForward" size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  eyebrow: {
    color: colors.primary,
    letterSpacing: 1.2,
    marginBottom: spacing.xs,
  },
  hero: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
    marginBottom: spacing.xl,
  },
  heroText: { flex: 1, paddingRight: spacing.lg },
  heroTitle: { marginBottom: spacing.xs },
  heroBody: { color: colors.textMuted },
  sectionTitle: { marginBottom: spacing.md },
  metrics: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.xl },
  actionGroup: {},
  action: {
    minHeight: 64,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
});
