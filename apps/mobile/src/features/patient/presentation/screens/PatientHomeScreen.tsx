import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, ScreenContainer, ScreenScroll, SosButton, colors, spacing } from '@/design-system';
import { EmergencyCallFailedToast, EmergencyCallLink, useEmergencyCall } from '@/features/failures';
import { LocationStateScreen, type DeviceLocationControls, type LocationRepository } from '@/features/location';
import type { MedicalProfile } from '../../application/models/PatientHomeModels';
import type { MedicalProfileRepository } from '../../application/ports/MedicalProfileRepository';
import type { LoadState } from '../../application/state/LoadState';
import { usePatientHome } from '../../application/usePatientHome';
import { HomeInfoCard, type HomeInfoCardProps } from '../components/HomeInfoCard';

export type PatientHomeScreenProps = {
  firstName: string;
  locationRepository: LocationRepository;
  medicalProfileRepository: MedicalProfileRepository;
  /** Ends the session; the navigator then leaves the private routes. */
  onSignOut: () => Promise<void>;
};

type CardContent = Pick<HomeInfoCardProps, 'icon' | 'title' | 'description' | 'action'>;

/** Up to this radius a paramedic can find the person without asking. */
const PRECISE_LOCATION_METERS = 50;
const SOS_TEXT_MAX_WIDTH = 272;

function locationCard({ state, retry }: DeviceLocationControls, onActivate: () => void): CardContent {
  const activate = { label: 'Activar', accessibilityLabel: 'Activar ubicación', onPress: onActivate };
  switch (state.status) {
    case 'permissionNeeded':
      return { icon: 'location', title: 'Activa tu ubicación', description: 'Así sabremos a dónde enviar ayuda.', action: activate };
    case 'permissionDenied':
      return { icon: 'locationOff', title: 'Sin permiso de ubicación', action: activate };
    case 'servicesOff':
      return { icon: 'locateOff', title: 'El GPS está desactivado', action: activate };
    case 'notFound':
      return {
        icon: 'locationOff',
        title: 'No encontramos tu ubicación',
        action: { label: 'Reintentar', accessibilityLabel: 'Reintentar ubicación', onPress: () => void retry() },
      };
    case 'ready': {
      const { address, accuracyMeters } = state.location;
      const quality = accuracyMeters <= PRECISE_LOCATION_METERS ? 'Ubicación precisa' : 'Ubicación aproximada';
      return { icon: 'location', title: address ?? 'Ubicación encontrada', description: `${quality} · ${Math.round(accuracyMeters)} m` };
    }
    default:
      return { icon: 'location', title: 'Buscando tu ubicación…' };
  }
}

function profileSummary({ bloodType, conditions, allergies }: MedicalProfile) {
  return [bloodType, ...conditions, `Alergias: ${allergies.join(', ') || 'Ninguna'}`].filter(Boolean).join(' · ');
}

function medicalProfileCard(state: LoadState<MedicalProfile | undefined>, onRetry: () => void): CardContent {
  const icon = 'heartRate';
  if (state.status === 'loading') return { icon, title: 'Cargando tu perfil médico…' };
  if (state.status === 'error') {
    return {
      icon,
      title: 'No pudimos cargar tu perfil médico',
      action: { label: 'Reintentar', accessibilityLabel: 'Reintentar perfil médico', onPress: onRetry },
    };
  }
  if (!state.data) return { icon, title: 'Aún no tienes perfil médico', description: 'Puedes pedir ayuda sin él.' };
  return { icon, title: 'Perfil médico listo', description: profileSummary(state.data) };
}

/**
 * Home of the patient role, reached after sign-in (ADR-003). The SOS and the
 * 123 line do not depend on any data, so they work while it loads, when it
 * fails and without connection. The location is only asked for when the
 * person chooses to activate it. Until help can be requested from the app
 * (MAF-24) the SOS calls the 123 line, and its text says so. "Cerrar sesión"
 * stays here until the Account screen exists (MAF-46).
 */
export function PatientHomeScreen({ firstName, locationRepository, medicalProfileRepository, onSignOut }: PatientHomeScreenProps) {
  const { location, medicalProfile, retryMedicalProfile } = usePatientHome(locationRepository, medicalProfileRepository);
  const { call, failed } = useEmergencyCall();
  const [signingOut, setSigningOut] = useState(false);
  const [activatingLocation, setActivatingLocation] = useState(false);
  const closeLocation = useCallback(() => setActivatingLocation(false), []);

  // Closes for good once there is a location, so a later search never covers the SOS.
  if (activatingLocation && location.state.status === 'ready') setActivatingLocation(false);

  function signOut() {
    setSigningOut(true);
    void onSignOut().finally(() => setSigningOut(false));
  }

  if (activatingLocation) return <LocationStateScreen location={location} onBack={closeLocation} />;
  return (
    <ScreenContainer style={styles.screen}>
      <ScreenScroll contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <View accessible accessibilityRole="header" accessibilityLabel={`Hola, ${firstName}`}>
          <AppText variant="body" tone="textSecondary">
            Hola,
          </AppText>
          <AppText variant="title1">{firstName}</AppText>
        </View>
        <HomeInfoCard variant="filled" {...locationCard(location, () => setActivatingLocation(true))} />
        <View style={styles.help}>
          <SosButton label="SOS" caption="Llamar al 123" accessibilityHint="Abre el teléfono con la línea de emergencias" onPress={() => void call()} />
          <AppText variant="body" style={styles.helpText}>Te comunicamos con la línea de emergencias 123.</AppText>
          <EmergencyCallLink label="¿Sin internet? Llama al 123" onPress={() => void call()} />
        </View>
        <HomeInfoCard variant="outlined" {...medicalProfileCard(medicalProfile, retryMedicalProfile)} />
        <Button label="Cerrar sesión" variant="ghost" fullWidth loading={signingOut} onPress={signOut} />
      </ScreenScroll>
      {failed ? <EmergencyCallFailedToast /> : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  content: { flexGrow: 1, gap: spacing.lg },
  help: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  helpText: { maxWidth: SOS_TEXT_MAX_WIDTH, marginTop: spacing.sm, textAlign: 'center', color: colors.ink600 },
});
