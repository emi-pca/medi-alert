import { useEffect, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { StateScreen } from '@/design-system';
import { EmergencyCallFailedToast, ServiceFailureScreen, useEmergencyCall } from '@/features/failures';
import type { EmergencyRepository } from '../../application/ports/EmergencyRepository';
import { useActiveEmergency } from '../../application/useActiveEmergency';
import { useCancelEmergency } from '../../application/useCancelEmergency';
import { SIMULATION_NOTICE } from '../content/simulationNotice';
import { CancelEmergencyScreen } from './CancelEmergencyScreen';
import { SearchingParamedicScreen } from './SearchingParamedicScreen';

export type ActiveEmergencyScreenProps = {
  repository: EmergencyRepository;
  /** Leaves towards the patient home. */
  onClose: () => void;
};

/**
 * Follows the emergency in progress: the search, the wait when every paramedic
 * is busy, and the cancellation. Leaving it does not cancel anything; the SOS
 * comes back here. The 123 line is always at hand.
 */
export function ActiveEmergencyScreen({ repository, onClose }: ActiveEmergencyScreenProps) {
  const { state, retry, overdue, keepWaiting } = useActiveEmergency(repository);
  const cancellation = useCancelEmergency(repository);
  const { call, failed } = useEmergencyCall();
  /** Emergency being cancelled. Kept apart, so an update meanwhile does not take the answer away. */
  const [cancellingId, setCancellingId] = useState<string>();
  const backKeepsEmergency = cancellingId !== undefined && cancellation.state !== 'cancelled';
  const cancelling = cancellation.state === 'cancelling';

  useEffect(() => {
    if (!backKeepsEmergency || Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!cancelling) setCancellingId(undefined);
      return true;
    });
    return () => subscription.remove();
  }, [backKeepsEmergency, cancelling]);

  const onCall = () => void call();

  function content() {
    if (cancellingId !== undefined) {
      return (
        <CancelEmergencyScreen
          state={cancellation.state}
          onConfirm={() => void cancellation.cancel(cancellingId)}
          onKeep={() => setCancellingId(undefined)}
          onCall={onCall}
          onClose={onClose}
        />
      );
    }
    switch (state.status) {
      case 'loading':
        return (
          <StateScreen
            icon="loading"
            tone="info"
            busy
            title="Consultando tu solicitud"
            description="Suele tardar unos segundos."
            primary={{ label: 'Llamar al 123', onPress: onCall, variant: 'emergency' }}
          />
        );
      case 'unavailable':
        return <ServiceFailureScreen reason={state.reason === 'network' ? 'network' : 'server'} emergencyCall onRetry={retry} />;
      case 'none':
        return (
          <StateScreen
            icon="inbox"
            title="No tienes una solicitud activa"
            description="Si necesitas ayuda, toca el SOS en el inicio o llama al 123."
            primary={{ label: 'Volver al inicio', onPress: onClose }}
            secondary={{ label: 'Llamar al 123', onPress: onCall }}
          />
        );
      case 'active':
        if (overdue) {
          return (
            <StateScreen
              icon="people"
              tone="warning"
              title="Todos los paramédicos están ocupados"
              description={`Seguimos buscando en tu zona. Si es grave, llama al 123 mientras esperas.\n\n${SIMULATION_NOTICE}`}
              primary={{ label: 'Llamar al 123', onPress: onCall, variant: 'emergency' }}
              secondary={{ label: 'Seguir esperando', onPress: keepWaiting }}
            />
          );
        }
        return (
          <SearchingParamedicScreen
            emergency={state.emergency}
            outdated={state.outdated}
            onCall={onCall}
            onCancel={() => {
              cancellation.reset();
              setCancellingId(state.emergency.id);
            }}
          />
        );
    }
  }

  return (
    <View style={styles.root}>
      {content()}
      {failed ? <EmergencyCallFailedToast /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
