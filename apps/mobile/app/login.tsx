import { Redirect } from 'expo-router';
import { mobileDependencies, useSession } from '@/application';
import { LoginScreen } from '@/features/authentication';

export default function Login() {
  const { state, establish } = useSession();
  if (state.status === 'authenticated') return <Redirect href="/session" />;
  return <LoginScreen repository={mobileDependencies.authRepository} onSignedIn={establish} />;
}
