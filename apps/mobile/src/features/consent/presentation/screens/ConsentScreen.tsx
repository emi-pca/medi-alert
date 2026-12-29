import { StyleSheet, View } from 'react-native';
import { AppText, Button, ScreenContainer, ScreenScroll, Toast, TopBar, borderWidths, colors, layout, spacing } from '@/design-system';
import type { ConsentFailureReason } from '../../application/models/ConsentError';
import { consentNotice } from '../content/consentNotice';

export type ConsentScreenProps = {
  submitting: boolean;
  failure?: ConsentFailureReason;
  onAccept: () => void;
  onDecline: () => void;
  onExit: () => void;
};

const failureMessages: Record<ConsentFailureReason, { title: string; description: string }> = {
  network: { title: 'Sin conexión a internet', description: 'Revisa tu conexión e inténtalo de nuevo.' },
  server: { title: 'El servidor no responde', description: 'Inténtalo de nuevo en unos minutos.' },
  unknown: { title: 'No pudimos registrar tu respuesta', description: 'Inténtalo de nuevo.' },
};

/**
 * Notice about the treatment of personal data, with an explicit answer. Both
 * answers stay visible while the text scrolls, and neither is preselected.
 */
export function ConsentScreen({ submitting, failure, onAccept, onDecline, onExit }: ConsentScreenProps) {
  return (
    <ScreenContainer style={styles.screen}>
      <View style={styles.bar}>
        <TopBar title="Tratamiento de datos" onBack={onExit} backAccessibilityLabel="Volver" />
      </View>
      <ScreenScroll contentContainerStyle={styles.content}>
        <View style={styles.block}>
          <AppText variant="title1" accessibilityRole="header">{consentNotice.title}</AppText>
          <AppText variant="body" style={styles.text}>{consentNotice.intro}</AppText>
        </View>
        {consentNotice.sections.map(({ heading, body }) => (
          <View key={heading} style={styles.block}>
            <AppText variant="headline" accessibilityRole="header">{heading}</AppText>
            <AppText variant="body" style={styles.text}>{body}</AppText>
          </View>
        ))}
      </ScreenScroll>
      <View style={styles.actions}>
        {failure ? (
          <Toast
            tone={failure === 'network' ? 'warning' : 'error'}
            icon={failure === 'network' ? 'wifiOff' : undefined}
            {...failureMessages[failure]}
            action={{ label: 'Reintentar', onPress: onAccept }}
          />
        ) : null}
        <Button label="Acepto y continuar" size="lg" fullWidth loading={submitting} onPress={onAccept} />
        <Button label="No acepto" variant="ghost" fullWidth disabled={submitting} onPress={onDecline} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  bar: { paddingHorizontal: layout.screenPadding },
  content: { gap: spacing.xxl },
  block: { gap: spacing.xs },
  text: { color: colors.ink600 },
  actions: {
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
    borderTopWidth: borderWidths.hairline,
    borderTopColor: colors.border,
  },
});
