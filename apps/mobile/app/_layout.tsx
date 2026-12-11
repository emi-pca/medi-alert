import * as SplashScreen from 'expo-splash-screen';
import { AppProviders } from '@/application/providers/AppProviders';
import { RootNavigator } from '@/application/navigation/RootNavigator';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
