import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { sizing } from '@/design-system';
import { PatientHomeScreen } from './PatientHomeScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

describe('PatientHomeScreen', () => {
  it('greets the patient by first name as the screen header', () => {
    render(<PatientHomeScreen firstName="Persona" onSignOut={jest.fn(async () => undefined)} />);

    expect(screen.getByRole('header', { name: 'Hola, Persona' })).toBeTruthy();
  });

  it('signs out with a large enough button that shows it is busy meanwhile', async () => {
    let finish!: () => void;
    const onSignOut = jest.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    render(<PatientHomeScreen firstName="Persona" onSignOut={onSignOut} />);
    const button = screen.getByRole('button', { name: 'Cerrar sesión' });
    expect(StyleSheet.flatten(button.props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);

    fireEvent.press(button);

    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Cerrar sesión' }).props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Cerrar sesión' }).props.accessibilityState).toMatchObject({ busy: false });
  });
});
