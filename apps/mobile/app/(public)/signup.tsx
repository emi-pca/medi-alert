import { router } from 'expo-router';
import { mobileDependencies } from '@/application';
import { SignupScreen } from '@/features/authentication';
import { ConsentGate } from '@/features/consent';

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Signup() {
  return (
    <ConsentGate repository={mobileDependencies.consentRepository} onExit={leave}>
      <SignupScreen />
    </ConsentGate>
  );
}
