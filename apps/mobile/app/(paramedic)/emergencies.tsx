import { useSession } from '@/application';
import { ParamedicHomeScreen } from '@/features/paramedic';

export default function ParamedicHome() {
  const { signOut } = useSession();
  return <ParamedicHomeScreen onSignOut={signOut} />;
}
