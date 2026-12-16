import { mobileDependencies } from '@/application';
import { WelcomeEntryScreen } from '@/features/onboarding';

export default function Index() {
  return <WelcomeEntryScreen repository={mobileDependencies.welcomePreferenceRepository} />;
}
