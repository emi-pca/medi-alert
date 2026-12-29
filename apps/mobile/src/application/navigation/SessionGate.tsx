import { router } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/design-system';
import { SessionExpiredScreen } from '@/features/authentication';
import { ServiceFailureScreen } from '@/features/failures';
import { useSession } from '../providers/SessionProvider';

/**
 * Covers the navigator while a stored session is restored, so no route is
 * shown and then redirected; when it could not be restored, so the person can
 * retry instead of signing in again (ADR-004); and when a renewal was rejected,
 * so the person sees "Tu sesión expiró" before signing in again (ADR-002).
 */
export function SessionGate({ children }: PropsWithChildren) {
  const { state, acknowledgeExpiry, retryRestore } = useSession();

  let overlay = null;
  if (state.status === 'restoring') {
    // Same background as the welcome, so restoring does not flash another color.
    overlay = <View testID="session-restoring" style={[StyleSheet.absoluteFill, styles.restoring]} />;
  } else if (state.status === 'unavailable') {
    // The role is unknown until the session is restored, so the 123 line is always offered.
    overlay = (
      <View style={StyleSheet.absoluteFill}>
        <ServiceFailureScreen reason={state.reason} retrying={state.retrying} emergencyCall onRetry={() => void retryRestore()} />
      </View>
    );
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
