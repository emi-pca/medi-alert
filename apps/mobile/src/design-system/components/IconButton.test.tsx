import type * as React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { IconButton, type IconButtonVariant } from './IconButton';
import { colors, elevation, opacity, radii, sizing } from '../theme';

const expectedBackground: Record<IconButtonVariant, string> = {
  plain: 'transparent',
  soft: colors.surfaceMuted,
  surface: colors.surface,
  brand: colors.secondaryAction,
};

function buttonStyle(props: Partial<React.ComponentProps<typeof IconButton>> = {}) {
  const { getByRole } = render(<IconButton icon="call" accessibilityLabel="Llamar" {...props} />);
  return StyleSheet.flatten(getByRole('button', { name: 'Llamar' }).props.style);
}

describe('IconButton', () => {
  it.each(Object.keys(expectedBackground) as IconButtonVariant[])('renders the %s variant', (variant) => {
    const { getByRole } = render(<IconButton icon="call" variant={variant} accessibilityLabel="Llamar" />);
    const style = StyleSheet.flatten(getByRole('button', { name: 'Llamar' }).props.style);

    expect(style.backgroundColor).toBe(expectedBackground[variant]);
    expect(style.width).toBe(sizing.touchTarget);
    expect(style.height).toBe(sizing.touchTarget);
    expect(style.borderRadius).toBe(radii.pill);
    expect(style.elevation ?? 0).toBe(variant === 'surface' ? elevation.medium.elevation : 0);
  });

  it('defaults to the soft variant', () => {
    expect(buttonStyle().backgroundColor).toBe(colors.surfaceMuted);
  });

  it('dims while pressed and when disabled', () => {
    expect(buttonStyle({ testOnly_pressed: true }).opacity).toBe(opacity.pressed);
    expect(buttonStyle({ disabled: true }).opacity).toBe(opacity.disabled);
    expect(buttonStyle().opacity).toBeUndefined();
  });

  it('keeps the icon decorative so the button label is the only announcement', () => {
    const { getByRole, getByLabelText } = render(<IconButton icon="close" accessibilityLabel="Cerrar" />);

    expect(getByRole('button', { name: 'Cerrar' })).toBeTruthy();
    expect(getByLabelText('Cerrar').props.accessibilityLabel).toBe('Cerrar');
  });

  it('calls onPress when enabled', () => {
    const onPress = jest.fn();
    const { getByRole } = render(<IconButton icon="close" accessibilityLabel="Cerrar" onPress={onPress} />);

    fireEvent.press(getByRole('button', { name: 'Cerrar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('exposes the disabled state and ignores presses', () => {
    const onPress = jest.fn();
    const { getByRole } = render(<IconButton icon="close" accessibilityLabel="Cerrar" disabled onPress={onPress} />);
    const button = getByRole('button', { name: 'Cerrar' });

    fireEvent.press(button);

    expect(onPress).not.toHaveBeenCalled();
    expect(button.props.accessibilityState).toEqual({ disabled: true });
  });
});
