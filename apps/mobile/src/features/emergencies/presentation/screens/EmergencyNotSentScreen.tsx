import { StyleSheet, View } from 'react-native';
import { StateScreen, TopBar } from '@/design-system';
import { EmergencyCallFailedToast, useEmergencyCall } from '@/features/failures';
import type { EmergencyRequestFailureReason } from '../../application/models/EmergencyRequestError';

export type EmergencyNotSentScreenProps = {
  reason: EmergencyRequestFailureReason;
  retrying: boolean;
  onRetry: () => void;
  onBack: () => void;
};

const descriptions: Record<EmergencyRequestFailureReason, string> = {
  network: 'No hay conexión a internet. Llama al 123: la llamada no necesita datos.',
  server: 'Hubo un problema con el servidor. Inténtalo de nuevo; si no funciona, llama al 123.',
  unknown: 'Algo no funcionó. Inténtalo de nuevo; si no funciona, llama al 123.',
};

/**
 * "No se pudo enviar la emergencia" of the Magic Patterns reference. Without a
 * connection the call comes first, as in `ServiceFailureScreen`. There is no
 * way back during a retry, because its answer would be lost.
 */
export function EmergencyNotSentScreen({ reason, retrying, onRetry, onBack }: EmergencyNotSentScreenProps) {
  const { call, failed } = useEmergencyCall();
  const retry = { label: 'Reintentar ahora', onPress: onRetry, loading: retrying };
  const callLine = { label: 'Llamar al 123', onPress: () => void call() };
  const callFirst = reason === 'network';

  return (
    <View style={styles.root}>
      <StateScreen
        icon="warning"
        tone="error"
        header={retrying ? <TopBar title="" /> : <TopBar title="" onBack={onBack} backAccessibilityLabel="Volver" />}
        title="No se pudo enviar la emergencia"
        description={descriptions[reason]}
        primary={{ ...(callFirst ? callLine : retry), variant: 'emergency' }}
        secondary={callFirst ? retry : callLine}
      />
      {failed ? <EmergencyCallFailedToast /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
