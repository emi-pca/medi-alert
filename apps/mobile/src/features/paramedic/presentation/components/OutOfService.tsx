import { StyleSheet, View } from 'react-native';
import { AppText, Icon, colors, radii, spacing } from '@/design-system';

/** Measures from the Magic Patterns reference. */
const BADGE_SIZE = 72;
const BADGE_ICON_SIZE = 32;
const DESCRIPTION_MAX_WIDTH = 272;

/** Takes the place of the list while the paramedic is not available. */
export function OutOfService() {
  return (
    <View style={styles.state}>
      <View style={styles.badge}>
        <Icon name="darkMode" size={BADGE_ICON_SIZE} color={colors.ink600} />
      </View>
      <AppText variant="title2" accessibilityRole="header" style={styles.title}>Estás fuera de servicio</AppText>
      <AppText variant="body" style={styles.description}>
        Activa tu disponibilidad para empezar a recibir emergencias de tu zona.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  state: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
  },
  title: { marginTop: spacing.xxl, textAlign: 'center' },
  description: { marginTop: spacing.sm, maxWidth: DESCRIPTION_MAX_WIDTH, textAlign: 'center', color: colors.ink600 },
});
