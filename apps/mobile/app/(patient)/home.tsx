import { useSession } from '@/application';
import { PatientHomeScreen } from '@/features/patient';

export default function PatientHome() {
  const { state, signOut } = useSession();
  if (state.status !== 'authenticated') return null;
  return <PatientHomeScreen firstName={state.user.firstName} onSignOut={signOut} />;
}
