import { useEffect, type ReactNode } from 'react';
import { AccessibilityInfo, ActivityIndicator, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { colors, layout, radii, spacing } from '../theme';

export type StateScreenTone = 'neutral' | 'info' | 'warning' | 'error';

export type StateScreenAction = {
  label: string;
  onPress: () => void;
  loading?: boolean;
};

export type StateScreenProps = {
  icon: IconName;
  tone?: StateScreenTone;
  /** Something is in progress: shows a spinner in place of the icon. */
  busy?: boolean;
  /** Bar at the top, for example a `TopBar` with the way back. */
  header?: ReactNode;
  /** What happened, supplied by the consuming feature. */
  title: string;
  /** What the person can do about it. */
  description: string;
  /** `emergency` is reserved for asking for help; every other action keeps the default. */
  primary: StateScreenAction & { variant?: 'default' | 'emergency' };
  secondary?: StateScreenAction;
};

/** Measures from the Magic Patterns reference. */
const BADGE_SIZE = 72;
const BADGE_ICON_SIZE = 32;
const DESCRIPTION_MAX_WIDTH = 272;

const toneStyles: Record<StateScreenTone, { background: string; icon: string }> = {
  neutral: { background: colors.ink100, icon: colors.ink600 },
  info: { background: colors.brand50, icon: colors.brand600 },
  warning: { background: colors.warn50, icon: colors.warn600 },
  error: { background: colors.sos50, icon: colors.sos600 },
};

/**
 * Full-screen state: what happened in the center and what to do about it at
 * the bottom. The message scrolls when large text does not fit, so the actions
 * stay visible. It replaces the current screen, so it is announced to screen
 * readers when it appears. For a state inside a screen use `StateView`.
 */
export function StateScreen({ icon, tone = 'neutral', busy = false, header, title, description, primary, secondary }: StateScreenProps) {
  useEffect(() => {
    if (Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(`${title}. ${description}`);
  }, [title, description]);

  return (
    <SafeAreaView style={styles.safe}>
      {header ? <View style={styles.header}>{header}</View> : null}
      <ScrollView contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <View testID="state-screen-badge" style={[styles.badge, { backgroundColor: toneStyles[tone].background }]}>
          {busy ? (
            <ActivityIndicator accessible accessibilityRole="progressbar" accessibilityLabel={title} accessibilityState={{ busy: true }} color={toneStyles[tone].icon} />
          ) : (
            <Icon name={icon} size={BADGE_ICON_SIZE} color={toneStyles[tone].icon} />
          )}
        </View>
        <AppText variant="title2" accessibilityRole="header" style={styles.title}>{title}</AppText>
        <AppText variant="body" style={styles.description}>{description}</AppText>
      </ScrollView>
      <View style={styles.actions}>
        <Button
          label={primary.label}
          variant={primary.variant === 'emergency' ? 'sos' : 'primary'}
          size="lg"
          fullWidth
          loading={primary.loading}
          onPress={primary.onPress}
        />
        {secondary ? (
          <Button label={secondary.label} variant="ghost" fullWidth loading={secondary.loading} onPress={secondary.onPress} />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  header: { paddingHorizontal: layout.screenPadding },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { marginTop: spacing.xxl, textAlign: 'center' },
  description: { marginTop: spacing.sm, maxWidth: DESCRIPTION_MAX_WIDTH, textAlign: 'center', color: colors.ink600 },
  actions: { gap: spacing.sm, paddingHorizontal: spacing.xxl, paddingBottom: spacing.xxxl },
});
