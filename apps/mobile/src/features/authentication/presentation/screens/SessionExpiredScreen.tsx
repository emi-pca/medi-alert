import { StateScreen } from '@/design-system';

export type SessionExpiredScreenProps = {
  onSignIn: () => void;
};

/** "Tu sesión expiró", following the Magic Patterns reference. */
export function SessionExpiredScreen({ onSignIn }: SessionExpiredScreenProps) {
  return (
    <StateScreen
      icon="lockClosed"
      title="Tu sesión expiró"
      description="Por seguridad, vuelve a iniciar sesión. Nunca cerramos la sesión durante una emergencia activa."
      primary={{ label: 'Iniciar sesión', onPress: onSignIn }}
    />
  );
}
