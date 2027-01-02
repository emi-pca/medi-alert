import { mobileDependencies, useSession } from '@/application';
import { ParamedicHomeScreen } from '@/features/paramedic';

export default function ParamedicHome() {
  const { signOut } = useSession();
  return <ParamedicHomeScreen availabilityRepository={mobileDependencies.availabilityRepository} onSignOut={signOut} />;
}
