import { Stack } from 'expo-router';
import { colors } from '@/design-system';
import { SessionGate } from './SessionGate';

export function RootNavigator() {
  return (
    <SessionGate>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
    </SessionGate>
  );
}
