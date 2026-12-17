import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, colors, spacing } from '@/design-system';

/**
 * Home of the paramedic role, reached after sign-in (ADR-003). For now it only
 * shows the Magic Patterns title; availability and the list of nearby
 * emergencies arrive with MAF-26 and MAF-28.
 */
export function ParamedicHomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <AppText variant="title1" accessibilityRole="header" style={styles.title}>
        Emergencias
      </AppText>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl },
  title: { paddingTop: spacing.lg },
});
