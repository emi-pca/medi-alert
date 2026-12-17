import { Stack } from 'expo-router';
import { colors } from '@/design-system';
import { useSession } from '../providers/SessionProvider';
import { routeAccess } from './routeAccess';
import { SessionGate } from './SessionGate';

const screenOptions = { headerShown: false, contentStyle: { backgroundColor: colors.background } };

/**
 * Root Stack with one protected group per audience (ADR-003). A group whose
 * guard is false is not part of the navigation tree: opening one of its routes
 * shows the first group available to the session, and when the session changes
 * the Stack moves to the group that now applies.
 */
export function RootNavigator() {
  const { state } = useSession();
  const access = routeAccess(state);

  return (
    <SessionGate>
      <Stack screenOptions={screenOptions}>
        <Stack.Protected guard={access.public}>
          <Stack.Screen name="(public)" />
        </Stack.Protected>
        <Stack.Protected guard={access.patient}>
          <Stack.Screen name="(patient)" />
        </Stack.Protected>
        <Stack.Protected guard={access.paramedic}>
          <Stack.Screen name="(paramedic)" />
        </Stack.Protected>
      </Stack>
    </SessionGate>
  );
}

/** Stack of a route group, with the same options as the root. */
export function GroupNavigator() {
  return <Stack screenOptions={screenOptions} />;
}
