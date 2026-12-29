import { StyleSheet, View } from 'react-native';
import { ScreenContainer, StateScreen, TopBar, colors, layout } from '@/design-system';
import { EmergencyCallFailedToast, useEmergencyCall } from '@/features/failures';

export type ConsentDeclinedScreenProps = {
  onReview: () => void;
  onExit: () => void;
};

/** Without the consent the app collects nothing, but help is still one call away. */
export function ConsentDeclinedScreen({ onReview, onExit }: ConsentDeclinedScreenProps) {
  const { call, failed } = useEmergencyCall();

  return (
    <ScreenContainer style={styles.screen}>
      <View style={styles.bar}>
        <TopBar title="Tratamiento de datos" onBack={onExit} backAccessibilityLabel="Volver" />
      </View>
      <StateScreen
        icon="shieldCheck"
        title="No guardamos tus datos"
        description="Sin tu autorización no podemos crear tu cuenta. En una emergencia, llama al 123: no necesitas registrarte."
        primary={{ label: 'Leer de nuevo', onPress: onReview }}
        secondary={{ label: 'Llamar al 123', onPress: () => void call() }}
      />
      {failed ? <EmergencyCallFailedToast /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  bar: { paddingHorizontal: layout.screenPadding },
});
