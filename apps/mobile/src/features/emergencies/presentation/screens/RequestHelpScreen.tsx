import { useEffect, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { AppText, Button, Icon, ScreenContainer, ScreenScroll, SegmentedControl, TopBar, borderWidths, colors, layout, radii, sizing, spacing } from '@/design-system';
import { EmergencyCallFailedToast, EmergencyCallLink, useEmergencyCall } from '@/features/failures';
import { LocationStateScreen, useDeviceLocation, type DeviceLocation, type LocationRepository } from '@/features/location';
import type { EmergencyRecipient, EmergencyType } from '../../application/models/EmergencyModels';
import type { EmergencyRepository } from '../../application/ports/EmergencyRepository';
import { useEmergencyRequest } from '../../application/useEmergencyRequest';
import { useHasActiveEmergency } from '../../application/useHasActiveEmergency';
import { EmergencyTypePicker } from '../components/EmergencyTypePicker';
import { EmergencyNotSentScreen } from './EmergencyNotSentScreen';

export type RequestHelpScreenProps = {
  repository: EmergencyRepository;
  locationRepository: LocationRepository;
  /** Must return a different identifier every time; see `EmergencyRepository`. */
  createRequestId: () => string;
  /** There is an emergency to follow: the one just sent, or one already in progress. Keep it stable. */
  onRequested: () => void;
  /** Leaves towards the patient home. */
  onClose: () => void;
};

const recipientLabels: Record<EmergencyRecipient, string> = { self: 'Para mí', other: 'Otra persona' };
const sharedData: Record<EmergencyRecipient, string> = {
  self: 'Se comparten tu ubicación y tu perfil médico.',
  other: 'Se comparte tu ubicación, sin tu perfil médico.',
};

const locationText = ({ address, accuracyMeters }: DeviceLocation) => address ?? `Tu ubicación actual · ${Math.round(accuracyMeters)} m`;

/**
 * "Pedir ayuda" of the Magic Patterns reference. Only the location is required;
 * the type and who needs help are optional. What was chosen is kept while the
 * location is solved. There is no way back while the request is being sent,
 * because its answer would be lost, but the 123 line stays available. Someone
 * who already has an emergency in progress is taken to it.
 */
export function RequestHelpScreen({ repository, locationRepository, createRequestId, onRequested, onClose }: RequestHelpScreenProps) {
  const location = useDeviceLocation(locationRepository);
  const { state, send, retry } = useEmergencyRequest(repository, createRequestId);
  const { call, failed } = useEmergencyCall();
  const [type, setType] = useState<EmergencyType>();
  const [recipient, setRecipient] = useState<EmergencyRecipient>('self');
  const alreadyRequested = useHasActiveEmergency(repository);
  const requested = state.status === 'sent' || (state.status === 'idle' && alreadyRequested);
  const sending = state.status === 'sending';
  const waiting = sending || (state.status === 'failed' && state.retrying);

  useEffect(() => {
    if (!waiting || Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, [waiting]);

  useEffect(() => {
    if (requested) onRequested();
  }, [onRequested, requested]);

  if (requested) return <ScreenContainer style={styles.screen} />;
  if (state.status === 'failed') {
    return <EmergencyNotSentScreen reason={state.reason} retrying={state.retrying} onRetry={() => void retry()} onBack={onClose} />;
  }

  // The location may be searched again meanwhile; what is being sent does not change.
  const destination = sending ? state.request.location : location.state.status === 'ready' ? location.state.location : undefined;
  if (!destination) return <LocationStateScreen location={location} onBack={onClose} />;

  return (
    <ScreenContainer style={styles.screen}>
      <View style={styles.bar}>
        {sending ? <TopBar title="Pedir ayuda" /> : <TopBar title="Pedir ayuda" onBack={onClose} backAccessibilityLabel="Volver" />}
      </View>
      <ScreenScroll contentContainerStyle={styles.content}>
        <View accessible style={styles.destination}>
          <Icon name="locate" size={sizing.iconMedium} color={colors.primaryAction} />
          <View style={styles.destinationText}>
            <AppText variant="caption" tone="textSecondary">Enviaremos a</AppText>
            <AppText variant="selectTile">{locationText(destination)}</AppText>
          </View>
        </View>
        {/* What is being sent cannot be changed any more. */}
        <View pointerEvents={sending ? 'none' : 'auto'} style={styles.questions}>
          <View style={styles.question}>
            <View>
              <AppText variant="headline" accessibilityRole="header">¿Qué está pasando?</AppText>
              <AppText variant="caption" tone="textSecondary">Opcional. Ayuda al paramédico a prepararse.</AppText>
            </View>
            <EmergencyTypePicker value={type} onChange={setType} />
          </View>
          <View style={styles.question}>
            <AppText variant="headline" accessibilityRole="header">¿Para quién es?</AppText>
            <SegmentedControl
              options={[recipientLabels.self, recipientLabels.other]}
              value={recipientLabels[recipient]}
              onChange={(label) => setRecipient(label === recipientLabels.other ? 'other' : 'self')}
            />
          </View>
        </View>
        <EmergencyCallLink label="¿Sin internet? Llama al 123" onPress={() => void call()} />
      </ScreenScroll>
      <View style={styles.actions}>
        <Button
          label="Enviar emergencia"
          variant="sos"
          size="lg"
          fullWidth
          loading={sending}
          leadingIcon={<Icon name="send" size={sizing.iconMedium} color={colors.surface} />}
          onPress={() => void send({ type, recipient, location: destination })}
        />
        <AppText variant="caption" tone="textSecondary" style={styles.shared}>{sharedData[recipient]}</AppText>
      </View>
      {failed ? <EmergencyCallFailedToast /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  bar: { paddingHorizontal: layout.screenPadding },
  content: { gap: spacing.xxl },
  destination: {
    minHeight: sizing.row,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.card,
    backgroundColor: colors.surfaceMuted,
  },
  destinationText: { flex: 1 },
  questions: { gap: spacing.xxl },
  question: { gap: spacing.md },
  actions: {
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
    borderTopWidth: borderWidths.hairline,
    borderTopColor: colors.border,
  },
  shared: { textAlign: 'center' },
});
