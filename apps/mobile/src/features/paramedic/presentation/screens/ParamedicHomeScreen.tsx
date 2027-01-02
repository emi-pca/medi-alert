import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppText, Button, ScreenContainer, ScreenScroll, StateView, Toast, colors, layout, spacing } from '@/design-system';
import type { AvailabilityFailureReason } from '../../application/models/AvailabilityError';
import type { AvailabilityRepository } from '../../application/ports/AvailabilityRepository';
import { useAvailability } from '../../application/useAvailability';
import { AvailabilityCard } from '../components/AvailabilityCard';
import { OutOfService } from '../components/OutOfService';

export type ParamedicHomeScreenProps = {
  availabilityRepository: AvailabilityRepository;
  /** Ends the session; the navigator then leaves the private routes. */
  onSignOut: () => Promise<void>;
};

function failureAdvice(reason: AvailabilityFailureReason) {
  return reason === 'network' ? 'Revisa tu conexión e inténtalo de nuevo.' : 'Inténtalo de nuevo en unos minutos.';
}

/**
 * Home of the paramedic role, reached after sign-in (ADR-003): availability
 * and, with MAF-28, the list of nearby emergencies. While the paramedic is not
 * available the list is not shown. "Cerrar sesión" stays here until the
 * Profile screen exists (MAF-47).
 */
export function ParamedicHomeScreen({ availabilityRepository, onSignOut }: ParamedicHomeScreenProps) {
  const { state, retryLoad, changeAvailability } = useAvailability(availabilityRepository);
  const [signingOut, setSigningOut] = useState(false);

  function signOut() {
    setSigningOut(true);
    void onSignOut().finally(() => setSigningOut(false));
  }

  return (
    <ScreenContainer style={styles.screen}>
      <ScreenScroll contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <AppText variant="title1" accessibilityRole="header">Emergencias</AppText>
        {state.status === 'loading' ? (
          <View style={styles.center}>
            <ActivityIndicator
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel="Cargando tu disponibilidad"
              accessibilityState={{ busy: true }}
              color={colors.primaryAction}
            />
          </View>
        ) : null}
        {state.status === 'loadFailed' ? (
          <View accessibilityLiveRegion="polite" style={styles.center}>
            <StateView
              title="No pudimos cargar tu disponibilidad"
              description={failureAdvice(state.reason)}
              primary={{ label: 'Reintentar', onPress: () => void retryLoad() }}
            />
          </View>
        ) : null}
        {state.status === 'ready' ? (
          <>
            <AvailabilityCard available={state.available} saving={state.saving} onChange={(available) => void changeAvailability(available)} />
            {state.available ? (
              <View style={styles.center}>
                <AppText variant="body" tone="textSecondary" style={styles.placeholder}>Las emergencias cercanas aparecerán aquí.</AppText>
              </View>
            ) : (
              <OutOfService />
            )}
          </>
        ) : null}
      </ScreenScroll>
      <View style={styles.footer}>
        {state.status === 'ready' && state.failure ? (
          <Toast
            tone="error"
            title={state.available ? 'Sigues disponible' : 'Sigues no disponible'}
            description={`No pudimos guardar el cambio. ${failureAdvice(state.failure)}`}
            action={{ label: 'Reintentar', onPress: () => void changeAvailability(!state.available) }}
          />
        ) : null}
        <Button label="Cerrar sesión" variant="ghost" fullWidth loading={signingOut} onPress={signOut} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { flexGrow: 1, gap: spacing.md },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  placeholder: { textAlign: 'center' },
  footer: { gap: spacing.sm, paddingHorizontal: layout.screenPadding, paddingBottom: spacing.lg },
});
