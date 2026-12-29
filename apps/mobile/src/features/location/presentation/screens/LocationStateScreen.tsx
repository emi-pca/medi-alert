import { useEffect } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { StateScreen, TopBar, type StateScreenProps } from '@/design-system';
import { EmergencyCallFailedToast, useEmergencyCall } from '@/features/failures';
import type { DeviceLocationControls } from '../../application/useDeviceLocation';

export type LocationStateScreenProps = {
  location: DeviceLocationControls;
  onBack: () => void;
};

type Content = Pick<StateScreenProps, 'icon' | 'tone' | 'busy' | 'title' | 'description'> & { action?: StateScreenProps['primary'] };

function contentFor({ state, requestPermission, openAppSettings, enableServices, retry }: DeviceLocationControls): Content {
  const isIOS = Platform.OS === 'ios';
  switch (state.status) {
    case 'permissionNeeded':
      return {
        icon: 'location',
        tone: 'info',
        title: 'Activa tu ubicación',
        description: 'La usamos para que el paramédico llegue a donde estás, y solo mientras tienes la app abierta. A continuación, tu celular te pedirá permiso.',
        action: { label: 'Continuar', onPress: () => void requestPermission() },
      };
    case 'permissionDenied':
      return {
        icon: 'shieldOff',
        tone: 'warning',
        title: 'Sin permiso de ubicación',
        description: isIOS
          ? 'El paramédico no sabrá a dónde llegar. En Ajustes, toca Ubicación y elige «Al usar la app».'
          : 'El paramédico no sabrá a dónde llegar. En Ajustes, entra a Permisos › Ubicación y permítela.',
        action: { label: 'Abrir Ajustes', onPress: () => void openAppSettings() },
      };
    case 'servicesOff':
      return {
        icon: 'locateOff',
        tone: 'warning',
        title: 'El GPS está desactivado',
        description: isIOS
          ? 'Actívalo para que el paramédico llegue exactamente a donde estás. Está en Ajustes › Privacidad › Ubicación.'
          : 'Actívalo para que el paramédico llegue exactamente a donde estás.',
        action: { label: 'Activar ubicación', onPress: () => void enableServices() },
      };
    case 'notFound':
      return {
        icon: 'locationOff',
        tone: 'warning',
        title: 'No encontramos tu ubicación',
        description: 'La señal es débil. Acércate a una ventana o sal a un lugar abierto e inténtalo de nuevo.',
        action: { label: 'Reintentar', onPress: () => void retry() },
      };
    default:
      return {
        icon: 'locate',
        tone: 'info',
        busy: true,
        title: 'Obteniendo tu ubicación',
        description: 'La necesitamos para que el paramédico llegue a donde estás. Suele tardar unos segundos.',
      };
  }
}

/**
 * What prevents the app from having the location, what to do about it and the
 * 123 line, following the Magic Patterns reference. Show it while the state of
 * `useDeviceLocation` is not `ready`.
 */
export function LocationStateScreen({ location, onBack }: LocationStateScreenProps) {
  const { call, failed } = useEmergencyCall();
  const { action, ...content } = contentFor(location);
  const callLine = { label: 'Llamar al 123', onPress: () => void call() };

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => subscription.remove();
  }, [onBack]);

  return (
    <View style={styles.root}>
      <StateScreen
        {...content}
        header={<TopBar title="" onBack={onBack} backAccessibilityLabel="Volver" />}
        primary={action ?? callLine}
        secondary={action ? callLine : undefined}
      />
      {failed ? <EmergencyCallFailedToast /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
