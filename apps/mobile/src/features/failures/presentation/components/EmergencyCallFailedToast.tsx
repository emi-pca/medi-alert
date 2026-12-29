import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast, spacing } from '@/design-system';

/** Shown over a screen when `useEmergencyCall` reports that the device cannot call. */
export function EmergencyCallFailedToast() {
  const insets = useSafeAreaInsets();

  return (
    <Toast
      tone="warning"
      icon="call"
      title="No pudimos abrir el teléfono"
      description="Marca 123 desde cualquier teléfono."
      style={[styles.toast, { top: insets.top + spacing.sm }]}
    />
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', left: spacing.md, right: spacing.md },
});
