import * as SplashScreen from 'expo-splash-screen';
import { AppProviders, RootNavigator } from '@/application';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
