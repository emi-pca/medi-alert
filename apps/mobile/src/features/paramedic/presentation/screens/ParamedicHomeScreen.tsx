import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, colors, spacing } from '@/design-system';

export type ParamedicHomeScreenProps = {
  /** Ends the session; the navigator then leaves the private routes. */
  onSignOut: () => Promise<void>;
};

/**
 * Home of the paramedic role, reached after sign-in (ADR-003). For now it only
 * shows the Magic Patterns title; availability and the list of nearby
 * emergencies arrive with MAF-26 and MAF-28. "Cerrar sesión" stays here until
 * the Profile screen exists (MAF-47).
 */
export function ParamedicHomeScreen({ onSignOut }: ParamedicHomeScreenProps) {
  const [signingOut, setSigningOut] = useState(false);

  function signOut() {
    setSigningOut(true);
    void onSignOut().finally(() => setSigningOut(false));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <AppText variant="title1" accessibilityRole="header" style={styles.title}>
        Emergencias
      </AppText>
      <Button label="Cerrar sesión" variant="danger" size="lg" fullWidth loading={signingOut} onPress={signOut} style={styles.signOut} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl },
  title: { flex: 1, paddingTop: spacing.lg },
  signOut: { marginBottom: spacing.lg },
});
