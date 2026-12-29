import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StateScreen, Toast, spacing, type StateScreenProps } from '@/design-system';
import { useEmergencyCall } from '../../application/useEmergencyCall';

/** Failures that affect any screen and can be retried. */
export type ServiceFailureReason = 'network' | 'server';

export type ServiceFailureScreenProps = {
  reason: ServiceFailureReason;
  onRetry: () => void;
  retrying?: boolean;
  /**
   * Offers the 123 line. Use it wherever a patient may need help; the
   * paramedic screens leave it out.
   */
  emergencyCall?: boolean;
  /** The person has an emergency in progress, so the text says it goes on. */
  activeEmergency?: boolean;
};

type Content = Pick<StateScreenProps, 'icon' | 'tone' | 'title' | 'description'>;

function contentFor(reason: ServiceFailureReason, emergencyCall: boolean, activeEmergency: boolean): Content {
  if (reason === 'network') {
    return {
      icon: 'wifiOff',
      tone: 'warning',
      title: 'Sin conexión a internet',
      description: emergencyCall
        ? 'Revisa tu conexión e inténtalo de nuevo. En una emergencia, llama directamente: la llamada no necesita datos.'
        : 'Revisa tu conexión e inténtalo de nuevo.',
    };
  }
  return {
    icon: 'serverError',
    tone: 'error',
    title: 'Algo salió mal de nuestro lado',
    description: activeEmergency
      ? 'No es tu culpa. Tu emergencia activa sigue en curso; solo esta pantalla no cargó.'
      : emergencyCall
        ? 'No es tu culpa. Inténtalo de nuevo en unos minutos. En una emergencia, llama al 123.'
        : 'No es tu culpa. Inténtalo de nuevo en unos minutos.',
  };
}

/**
 * "Sin conexión a internet" and "Algo salió mal de nuestro lado", following
 * the Magic Patterns reference. Without a connection the call comes first,
 * because it is the only way to get help; with a server error, retrying does.
 */
export function ServiceFailureScreen({ reason, onRetry, retrying = false, emergencyCall = false, activeEmergency = false }: ServiceFailureScreenProps) {
  const { call, failed } = useEmergencyCall();
  const insets = useSafeAreaInsets();
  const retry = { label: 'Reintentar', onPress: onRetry, loading: retrying };
  const callLine = { label: 'Llamar al 123', onPress: () => void call() };
  const callFirst = emergencyCall && reason === 'network';

  return (
    <View style={styles.root}>
      <StateScreen
        {...contentFor(reason, emergencyCall, activeEmergency)}
        primary={callFirst ? { ...callLine, variant: 'emergency' } : retry}
        secondary={callFirst ? retry : emergencyCall ? callLine : undefined}
      />
      {failed ? (
        <Toast
          tone="error"
          icon="call"
          title="No pudimos abrir el teléfono"
          description="Marca 123 desde cualquier teléfono."
          style={[styles.toast, { top: insets.top + spacing.sm }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  toast: { position: 'absolute', left: spacing.md, right: spacing.md },
});
