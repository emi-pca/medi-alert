import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SosButton } from './SosButton';
import { colors, interaction, opacity, sizing } from '../theme';

const button = () => screen.getByRole('button', { name: 'Auxilio. Pedir ahora' });

describe('SosButton', () => {
  it('is a red circle larger than the primary action', () => {
    render(<SosButton label="Auxilio" caption="Pedir ahora" />);
    const style = StyleSheet.flatten(button().props.style);

    expect(style).toMatchObject({ width: interaction.sosSize, minHeight: interaction.sosSize, backgroundColor: colors.sos600 });
    expect(interaction.sosSize).toBeGreaterThanOrEqual(sizing.buttonLarge);
  });

  it('shows its texts and is announced as a single button', () => {
    render(<SosButton label="Auxilio" caption="Pedir ahora" accessibilityHint="Abre el teléfono" />);

    expect(screen.getByText('Auxilio')).toBeTruthy();
    expect(screen.getByText('Pedir ahora')).toBeTruthy();
    expect(button().props.accessibilityHint).toBe('Abre el teléfono');
  });

  it('calls onPress', () => {
    const onPress = jest.fn();
    render(<SosButton label="Auxilio" caption="Pedir ahora" onPress={onPress} />);

    fireEvent.press(button());

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('dims while pressed', () => {
    render(<SosButton label="Auxilio" caption="Pedir ahora" testOnly_pressed />);

    expect(StyleSheet.flatten(button().props.style).opacity).toBe(opacity.pressed);
  });
});
