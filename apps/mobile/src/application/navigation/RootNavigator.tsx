import { Stack } from 'expo-router';
import { colors } from '@/design-system';

export function RootNavigator() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
