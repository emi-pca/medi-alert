import { StyleSheet, View } from 'react-native';
import { StateScreen } from '@/design-system';
import { EmergencyCallFailedToast, useEmergencyCall } from '@/features/failures';

export type EmergencySentScreenProps = { onClose: () => void };

/**
 * Shown while requests go to the simulated repository: it must not let anyone
 * believe that help is on its way. "Buscando paramédico" replaces it (MAF-25).
 */
export function EmergencySentScreen({ onClose }: EmergencySentScreenProps) {
  const { call, failed } = useEmergencyCall();

  return (
    <View style={styles.root}>
      <StateScreen
        icon="warning"
        tone="warning"
        title="Solicitud de prueba"
        description="Esta es una versión de prueba: ningún paramédico recibió tu solicitud. Si es una emergencia real, llama al 123."
        primary={{ label: 'Llamar al 123', onPress: () => void call(), variant: 'emergency' }}
        secondary={{ label: 'Volver al inicio', onPress: onClose }}
      />
      {failed ? <EmergencyCallFailedToast /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
