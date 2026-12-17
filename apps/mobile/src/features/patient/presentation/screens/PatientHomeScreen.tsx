import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, colors, spacing } from '@/design-system';

export type PatientHomeScreenProps = {
  firstName: string;
  /** Ends the session; the navigator then leaves the private routes. */
  onSignOut: () => Promise<void>;
};

/**
 * Home of the patient role, reached after sign-in (ADR-003). For now it only
 * greets the person, like the Magic Patterns header; the SOS, location and
 * medical profile arrive with MAF-22. "Cerrar sesión" stays here until the
 * Account screen exists (MAF-46).
 */
export function PatientHomeScreen({ firstName, onSignOut }: PatientHomeScreenProps) {
  const [signingOut, setSigningOut] = useState(false);

  function signOut() {
    setSigningOut(true);
    void onSignOut().finally(() => setSigningOut(false));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View accessible accessibilityRole="header" accessibilityLabel={`Hola, ${firstName}`} style={styles.header}>
        <AppText variant="body" tone="textSecondary">
          Hola,
        </AppText>
        <AppText variant="title1">{firstName}</AppText>
      </View>
      <Button label="Cerrar sesión" variant="danger" size="lg" fullWidth loading={signingOut} onPress={signOut} style={styles.signOut} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl },
  header: { flex: 1, paddingTop: spacing.lg },
  signOut: { marginBottom: spacing.lg },
});
