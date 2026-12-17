import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { sizing } from '@/design-system';
import { SessionActiveScreen } from './SessionActiveScreen';
import { SessionExpiredScreen } from './SessionExpiredScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

describe('SessionExpiredScreen', () => {
  it('explains the expiry and signs in again with a large enough button', () => {
    const onSignIn = jest.fn();
    render(<SessionExpiredScreen onSignIn={onSignIn} />);

    expect(screen.getByRole('header', { name: 'Tu sesión expiró' })).toBeTruthy();
    expect(screen.getByText('Por seguridad, vuelve a iniciar sesión. Nunca cerramos la sesión durante una emergencia activa.')).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Iniciar sesión' });
    expect(StyleSheet.flatten(button.props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
    fireEvent.press(button);

    expect(onSignIn).toHaveBeenCalledTimes(1);
  });
});

describe('SessionActiveScreen', () => {
  it.each([
    ['patient', 'Ingresaste como paciente.'],
    ['paramedic', 'Ingresaste como paramédico.'],
  ] as const)('names the %s role', (role, text) => {
    render(<SessionActiveScreen user={{ id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role }} />);

    expect(screen.getByRole('header', { name: 'Sesión activa' })).toBeTruthy();
    expect(screen.getByText(text)).toBeTruthy();
  });
});
