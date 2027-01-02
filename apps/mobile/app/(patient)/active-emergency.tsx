import { router } from 'expo-router';
import { mobileDependencies } from '@/application';
import { ActiveEmergencyScreen } from '@/features/emergencies';

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/home');
}

export default function ActiveEmergency() {
  return <ActiveEmergencyScreen repository={mobileDependencies.emergencyRepository} onClose={leave} />;
}
