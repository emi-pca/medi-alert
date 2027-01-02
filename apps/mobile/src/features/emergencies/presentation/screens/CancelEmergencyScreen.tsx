import { StateScreen } from '@/design-system';
import type { CancellationState } from '../../application/state/CancellationState';

export type CancelEmergencyScreenProps = {
  state: CancellationState;
  onConfirm: () => void;
  /** Goes back to the emergency without cancelling it. */
  onKeep: () => void;
  onCall: () => void;
  /** Leaves once it is cancelled. */
  onClose: () => void;
};

/**
 * Asks before cancelling and reports how it went. Keeping the request is the
 * main action, so nobody loses it by pressing too fast. It does not depend on
 * the state of the emergency, so later screens can use it too.
 */
export function CancelEmergencyScreen({ state, onConfirm, onKeep, onCall, onClose }: CancelEmergencyScreenProps) {
  switch (state) {
    case 'idle':
      return (
        <StateScreen
          icon="help"
          tone="warning"
          title="¿Cancelar la solicitud?"
          description="Dejaremos de buscar un paramédico para ti. Si todavía necesitas ayuda, no la canceles."
          primary={{ label: 'No, seguir buscando', onPress: onKeep }}
          secondary={{ label: 'Sí, cancelar', onPress: onConfirm }}
        />
      );
    case 'cancelling':
      return (
        <StateScreen
          icon="loading"
          tone="info"
          busy
          title="Cancelando la solicitud"
          description="Suele tardar unos segundos."
          primary={{ label: 'Llamar al 123', onPress: onCall, variant: 'emergency' }}
        />
      );
    case 'failed':
      return (
        <StateScreen
          icon="warning"
          tone="error"
          title="No pudimos confirmar la cancelación"
          description="Tu solicitud puede seguir activa. Revisa tu conexión e inténtalo de nuevo."
          primary={{ label: 'Reintentar', onPress: onConfirm }}
          secondary={{ label: 'Volver a la solicitud', onPress: onKeep }}
        />
      );
    case 'cancelled':
      return (
        <StateScreen
          icon="error"
          title="Emergencia cancelada"
          description="Ya no buscamos un paramédico para ti. Si vuelves a necesitar ayuda, toca el SOS o llama al 123."
          primary={{ label: 'Volver al inicio', onPress: onClose }}
        />
      );
  }
}
