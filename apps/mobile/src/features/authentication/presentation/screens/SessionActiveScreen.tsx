import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Icon, colors, spacing } from '@/design-system';
import type { AuthenticatedUser } from '../../application/models/AuthModels';

export type SessionActiveScreenProps = {
  user: AuthenticatedUser;
};

const roleNames: Record<AuthenticatedUser['role'], string> = {
  patient: 'paciente',
  paramedic: 'paramédico',
};

/**
 * Provisional destination of an active session. MAF-17 replaces it with the
 * home of each role.
 */
export function SessionActiveScreen({ user }: SessionActiveScreenProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Icon name="success" size={40} color={colors.ok600} />
        <AppText variant="title2" accessibilityRole="header" style={styles.centered}>
          Sesión activa
        </AppText>
        <AppText variant="body" style={[styles.centered, styles.description]}>
          {`Ingresaste como ${roleNames[user.role]}.`}
        </AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface, paddingHorizontal: spacing.xxl },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  centered: { textAlign: 'center' },
  description: { color: colors.ink600 },
});
