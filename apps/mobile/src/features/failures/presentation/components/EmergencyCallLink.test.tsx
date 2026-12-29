import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { colors, sizing } from '@/design-system';
import { EmergencyCallLink } from './EmergencyCallLink';

describe('EmergencyCallLink', () => {
  it('is a large enough button without red', () => {
    const onPress = jest.fn();
    render(<EmergencyCallLink label="Llama al 123" onPress={onPress} />);
    const link = screen.getByRole('button', { name: 'Llama al 123' });

    fireEvent.press(link);

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(StyleSheet.flatten(link.props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
    expect(StyleSheet.flatten(screen.getByText('Llama al 123').props.style).color).toBe(colors.brand700);
  });
});
