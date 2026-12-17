import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Icon, colors, spacing } from '@/design-system';

export type SessionExpiredScreenProps = {
  onSignIn: () => void;
};

const BADGE_SIZE = 72;

/** "Tu sesión expiró", following the Magic Patterns reference. */
export function SessionExpiredScreen({ onSignIn }: SessionExpiredScreenProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.badge}>
          <Icon name="lockClosed" size={32} color={colors.ink600} />
        </View>
        <AppText variant="title2" accessibilityRole="header" style={styles.title}>
          Tu sesión expiró
        </AppText>
        <AppText variant="body" style={styles.description}>
          Por seguridad, vuelve a iniciar sesión. Nunca cerramos la sesión durante una emergencia activa.
        </AppText>
      </View>
      <Button label="Iniciar sesión" size="lg" fullWidth onPress={onSignIn} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxxl,
  },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    backgroundColor: colors.ink100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: spacing.xxl, textAlign: 'center' },
  description: { marginTop: spacing.sm, maxWidth: 272, textAlign: 'center', color: colors.ink600 },
});
