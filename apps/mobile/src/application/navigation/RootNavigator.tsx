import { Stack } from 'expo-router';
import { colors } from '@/design-system/theme';

export function RootNavigator() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
