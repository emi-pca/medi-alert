import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { colors, elevation, motion, opacity, radii, sizing, spacing } from '../theme';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export type ToastProps = Omit<ViewProps, 'children' | 'role' | 'accessibilityRole' | 'accessibilityLiveRegion'> & {
  /** Short message, supplied by the consuming feature. */
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Overrides the default icon of the tone. */
  icon?: IconName;
  action?: { label: string; onPress: () => void };
};

const toneStyles: Record<ToastTone, { icon: IconName; background: string }> = {
  info: { icon: 'notifications', background: colors.brand600 },
  success: { icon: 'success', background: colors.ok600 },
  warning: { icon: 'warning', background: colors.warn600 },
  error: { icon: 'error', background: colors.sos600 },
};

/** Measures from the Magic Patterns reference: 36 pt tone badge with an 18 pt glyph. */
const BADGE_SIZE = 36;
const BADGE_ICON_SIZE = 18;
/** Entry offset in points; duration and curve come from the motion tokens. */
const ENTRY_OFFSET = spacing.sm;
const [x1, y1, x2, y2] = motion.easing.match(/[\d.]+/g)!.map(Number);
const entryEasing = Easing.bezier(x1, y1, x2, y2);

/** Tracks the system "reduce motion" setting; `null` until the first answer arrives. */
function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => { if (active) setReduceMotion(enabled); },
      () => { if (active) setReduceMotion(false); },
    );
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduceMotion;
}

/**
 * Brief, non-blocking message on a dark floating surface. The consumer decides
 * when it is rendered and for how long; the toast announces its content to
 * screen readers when it appears and enters without motion when the system
 * asks to reduce it.
 */
export function Toast({ title, description, tone = 'info', icon, action, style, ...props }: ToastProps) {
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const announcement = description ? `${title}. ${description}` : title;

  useEffect(() => {
    if (Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(announcement);
  }, [announcement]);

  useEffect(() => {
    if (reduceMotion === null) return;
    if (reduceMotion) {
      progress.stopAnimation();
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: motion.normal,
      easing: entryEasing,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reduceMotion]);

  const translateY = useMemo(() => progress.interpolate({ inputRange: [0, 1], outputRange: [ENTRY_OFFSET, 0] }), [progress]);

  return (
    <Animated.View
      {...props}
      role={tone === 'error' ? 'alert' : 'status'}
      style={[styles.toast, { opacity: progress, transform: [{ translateY }] }, style]}
    >
      <View testID="toast-badge" style={[styles.iconBadge, { backgroundColor: toneStyles[tone].background }]}>
        <Icon name={icon ?? toneStyles[tone].icon} size={BADGE_ICON_SIZE} color={colors.textOnInverse} />
      </View>
      <View style={styles.text}>
        <AppText variant="toastTitle" tone="textOnInverse">{title}</AppText>
        {description ? <AppText variant="caption" tone="textOnInverseMuted" numberOfLines={2}>{description}</AppText> : null}
      </View>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <AppText variant="segment" tone="actionOnInverse">{action.label}</AppText>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingRight: spacing.sm,
    borderRadius: radii.card,
    backgroundColor: colors.inverseSurface,
    ...elevation.medium,
  },
  iconBadge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0, gap: 2 },
  action: {
    minHeight: sizing.touchTarget,
    minWidth: sizing.touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPressed: { opacity: opacity.pressed },
});
