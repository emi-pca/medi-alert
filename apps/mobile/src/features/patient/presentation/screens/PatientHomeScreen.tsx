import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, colors, spacing } from '@/design-system';

export type PatientHomeScreenProps = {
  firstName: string;
};

/**
 * Home of the patient role, reached after sign-in (ADR-003). For now it only
 * greets the person, like the Magic Patterns header; the SOS, location and
 * medical profile arrive with MAF-22.
 */
export function PatientHomeScreen({ firstName }: PatientHomeScreenProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <View accessible accessibilityRole="header" accessibilityLabel={`Hola, ${firstName}`} style={styles.header}>
        <AppText variant="body" tone="textSecondary">
          Hola,
        </AppText>
        <AppText variant="title1">{firstName}</AppText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl },
  header: { paddingTop: spacing.lg },
});
