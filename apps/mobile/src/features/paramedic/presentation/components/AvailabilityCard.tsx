import { StyleSheet, View } from 'react-native';
import { AppText, Switch, colors, radii, spacing } from '@/design-system';

export type AvailabilityCardProps = {
  available: boolean;
  /** The server has not confirmed the change yet. */
  saving: boolean;
  onChange: (available: boolean) => void;
};

function hint({ available, saving }: Pick<AvailabilityCardProps, 'available' | 'saving'>) {
  if (saving) return 'Guardando el cambio…';
  return available ? 'Recibes emergencias cercanas' : 'No recibirás alertas nuevas';
}

/** Whether the paramedic receives emergencies, with the switch to change it. */
export function AvailabilityCard({ available, saving, onChange }: AvailabilityCardProps) {
  return (
    <View style={styles.card}>
      <View accessible style={styles.copy}>
        <AppText variant="selectTile">{available ? 'Disponible' : 'No disponible'}</AppText>
        <AppText variant="caption" tone="textSecondary">{hint({ available, saving })}</AppText>
      </View>
      <Switch accessibilityLabel="Disponible para emergencias" tone="ok" checked={available} disabled={saving} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.card,
    backgroundColor: colors.background,
  },
  copy: { flex: 1 },
});
