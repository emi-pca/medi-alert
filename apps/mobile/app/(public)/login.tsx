import { mobileDependencies, useSession } from '@/application';
import { LoginScreen } from '@/features/authentication';

export default function Login() {
  const { establish } = useSession();
  return <LoginScreen repository={mobileDependencies.authRepository} onSignedIn={establish} />;
}
