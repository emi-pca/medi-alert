import { StyleSheet, View } from 'react-native';
import { AppText, Badge, Button, Icon, ScreenContainer, ScreenScroll, borderWidths, colors, layout, radii, sizing, spacing, type IconName } from '@/design-system';
import type { ActiveEmergency } from '../../application/models/EmergencyModels';
import { emergencyTypes } from '../content/emergencyTypes';
import { SIMULATION_NOTICE } from '../content/simulationNotice';

export type SearchingParamedicScreenProps = {
  emergency: ActiveEmergency;
  /** The last update failed. */
  outdated: boolean;
  onCall: () => void;
  onCancel: () => void;
};

/** Measures from the Magic Patterns reference. */
const HALO_SIZE = 164;
const BADGE_SIZE = 72;
const BADGE_ICON_SIZE = 32;

/** Hour of the phone, in 24 hours. */
function timeOf(isoDate: string) {
  const date = new Date(isoDate);
  return [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':');
}

function SentRow({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View accessible accessibilityLabel={`${text}, enviado`} style={styles.row}>
      <Icon name={icon} size={sizing.iconMedium} color={colors.ink600} />
      <AppText variant="body" style={styles.rowText}>{text}</AppText>
      <Icon name="check" size={sizing.iconMedium} color={colors.success} />
    </View>
  );
}

/** "Buscando al paramédico más cercano" of the Magic Patterns reference: confirms what was sent while the person waits. */
export function SearchingParamedicScreen({ emergency, outdated, onCall, onCancel }: SearchingParamedicScreenProps) {
  const type = emergency.type && emergencyTypes[emergency.type];

  return (
    <ScreenContainer style={styles.screen}>
      <ScreenScroll contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <View style={styles.code}>
          <Badge label={emergency.code} tone="brand" />
        </View>
        <View style={styles.halo}>
          <View style={styles.badge}>
            <Icon name="ambulance" size={BADGE_ICON_SIZE} color={colors.surface} />
          </View>
        </View>
        <View style={styles.message}>
          <AppText variant="title2" accessibilityRole="header" style={styles.centered}>Buscando al paramédico más cercano</AppText>
          <AppText variant="body" style={styles.centered}>{`Registramos tu solicitud a las ${timeOf(emergency.requestedAt)}.`}</AppText>
        </View>
        <View style={styles.sent}>
          <SentRow icon="location" text={emergency.address ?? 'Tu ubicación'} />
          {type ? <SentRow icon={type.icon} text={type.label} /> : null}
        </View>
        <View style={styles.notice}>
          <AppText variant="caption" style={styles.noticeText}>{SIMULATION_NOTICE}</AppText>
        </View>
        <View accessibilityLiveRegion="polite">
          {outdated ? <AppText variant="caption" style={styles.centered}>No pudimos actualizar el estado. Seguimos intentando.</AppText> : null}
        </View>
      </ScreenScroll>
      <View style={styles.actions}>
        <Button label="Llamar a la línea 123" variant="secondary" size="lg" fullWidth leadingIcon={<Icon name="call" size={sizing.iconMedium} />} onPress={onCall} />
        <Button label="Cancelar solicitud" variant="danger" fullWidth onPress={onCancel} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { flexGrow: 1, gap: spacing.xl },
  code: { alignItems: 'flex-end' },
  halo: {
    alignSelf: 'center',
    width: HALO_SIZE,
    height: HALO_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand50,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand600,
  },
  message: { gap: spacing.sm },
  centered: { textAlign: 'center' },
  sent: { paddingHorizontal: spacing.lg, borderRadius: radii.card, backgroundColor: colors.surfaceMuted },
  row: { minHeight: sizing.touchTarget, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  rowText: { flex: 1 },
  notice: { padding: spacing.md, borderRadius: radii.input, backgroundColor: colors.warn50 },
  noticeText: { textAlign: 'center', color: colors.warn600 },
  actions: {
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
    borderTopWidth: borderWidths.hairline,
    borderTopColor: colors.border,
  },
});
