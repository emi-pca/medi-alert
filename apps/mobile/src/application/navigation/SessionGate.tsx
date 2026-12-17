import { router } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/design-system';
import { SessionExpiredScreen } from '@/features/authentication';
import { useSession } from '../providers/SessionProvider';

/**
 * Covers the navigator while a stored session is restored, so no route is
 * shown and then redirected, and when a renewal was rejected, so the person
 * sees "Tu sesión expiró" before signing in again (ADR-002).
 */
export function SessionGate({ children }: PropsWithChildren) {
  const { state, acknowledgeExpiry } = useSession();

  let overlay = null;
  if (state.status === 'restoring') {
    // Same background as the welcome, so restoring does not flash another color.
    overlay = <View testID="session-restoring" style={[StyleSheet.absoluteFill, styles.restoring]} />;
  } else if (state.status === 'anonymous' && state.expired) {
    overlay = (
      <View style={StyleSheet.absoluteFill}>
        <SessionExpiredScreen
          onSignIn={() => {
            router.replace('/login');
            acknowledgeExpiry();
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.root} importantForAccessibility={overlay ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={Boolean(overlay)}>
        {children}
      </View>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  restoring: { backgroundColor: colors.brand600 },
});
