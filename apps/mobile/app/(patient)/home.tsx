import { router } from 'expo-router';
import { mobileDependencies, useSession } from '@/application';
import { PatientHomeScreen } from '@/features/patient';

export default function PatientHome() {
  const { state, signOut } = useSession();
  if (state.status !== 'authenticated') return null;
  return (
    <PatientHomeScreen
      firstName={state.user.firstName}
      locationRepository={mobileDependencies.locationRepository}
      medicalProfileRepository={mobileDependencies.medicalProfileRepository}
      // `navigate` does not open the screen twice when the SOS is pressed twice.
      onRequestHelp={() => router.navigate('/request-help')}
      onSignOut={signOut}
    />
  );
}
