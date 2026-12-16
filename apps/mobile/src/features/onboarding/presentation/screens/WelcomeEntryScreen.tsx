import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/design-system';
import type { WelcomePreferenceRepository } from '../../application/ports/WelcomePreferenceRepository';
import { useWelcomeGate } from '../../application/useWelcomeGate';
import { WelcomeScreen } from './WelcomeScreen';

export type WelcomeEntryScreenProps = {
  repository: WelcomePreferenceRepository;
};

/**
 * App entry: shows the welcome only on first use. Until session routing exists
 * (MAF-17), a returning person goes straight to sign-in.
 */
export function WelcomeEntryScreen({ repository }: WelcomeEntryScreenProps) {
  const { status, markSeen } = useWelcomeGate(repository);

  if (status === 'skip') return <Redirect href="/login" />;
  if (status === 'show') return <WelcomeScreen onContinue={markSeen} />;

  // Same background as the welcome, so the check does not flash another color.
  return <View testID="welcome-entry-checking" style={styles.checking} />;
}

const styles = StyleSheet.create({
  checking: {
    flex: 1,
    backgroundColor: colors.brand600,
  },
});
