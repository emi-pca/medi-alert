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
      onSignOut={signOut}
    />
  );
}
