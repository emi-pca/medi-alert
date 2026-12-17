import { Redirect } from 'expo-router';
import { mobileDependencies, useSession } from '@/application';
import { WelcomeEntryScreen } from '@/features/onboarding';

export default function Index() {
  const { state } = useSession();
  if (state.status === 'authenticated') return <Redirect href="/session" />;
  return <WelcomeEntryScreen repository={mobileDependencies.welcomePreferenceRepository} />;
}
