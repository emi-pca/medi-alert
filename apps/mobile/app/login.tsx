import { mobileDependencies } from '@/application';
import { LoginScreen } from '@/features/authentication';

export default function Login() {
  return <LoginScreen repository={mobileDependencies.authRepository} />;
}
