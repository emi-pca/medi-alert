import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { Button } from './Button';
import { spacing } from '../theme';
export function StateView({
  icon,
  title,
  description,
  primary,
  secondary,
  tone = "empty",
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  primary?: { label: string; onPress?: () => void };
  secondary?: { label: string; onPress?: () => void };
  tone?: "error" | "empty" | "success" | "loading";
}) {
  return (
    <View style={styles.view}>
      <View style={styles.icon}>{icon}</View>
      <AppText variant="title2" style={styles.title}>{title}</AppText>
      {description && <AppText variant="body" tone="textMuted" style={styles.description}>{description}</AppText>}
      {primary && (
        <Button
          label={primary.label}
          onPress={primary.onPress}
          variant={tone === "error" ? "sos" : "primary"}
        />
      )}
      {secondary && (
        <Button
          label={secondary.label}
          onPress={secondary.onPress}
          variant="ghost"
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  view: {
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xxl,
    gap: spacing.md,
  },
  icon: { minHeight: 48 },
  title: {
    textAlign: "center",
  },
  description: {
    textAlign: "center",
    marginBottom: spacing.sm,
  },
});
