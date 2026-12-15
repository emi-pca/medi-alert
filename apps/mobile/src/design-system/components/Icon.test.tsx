import { render } from '@testing-library/react-native';
import { Platform } from 'react-native';
import { Icon, iconNames, type IconName } from './Icon';
import { colors, sizing } from '../theme';

const allNames = Object.keys(iconNames) as IconName[];

describe('Icon', () => {
  it.each(allNames)('renders the %s glyph from the semantic registry', (name) => {
    const { getByTestId } = render(<Icon name={name} testID={name} />);

    expect(getByTestId(name, { includeHiddenElements: true })).toBeTruthy();
  });

  it('applies the default size, color, and stroke', () => {
    const { UNSAFE_getByType } = render(<Icon name="siren" />);
    const glyph = UNSAFE_getByType(iconNames.siren);

    expect(glyph.props).toEqual(expect.objectContaining({ size: sizing.iconMedium, color: colors.text, strokeWidth: 2 }));
  });

  it('accepts a custom size, color, and stroke', () => {
    const { UNSAFE_getByType } = render(<Icon name="ambulance" size={sizing.iconLarge} color={colors.emergency} strokeWidth={1.5} />);
    const glyph = UNSAFE_getByType(iconNames.ambulance);

    expect(glyph.props).toEqual(expect.objectContaining({ size: sizing.iconLarge, color: colors.emergency, strokeWidth: 1.5 }));
  });

  it('can be exposed without a label when the consumer opts in', () => {
    const { getByTestId } = render(<Icon name="location" accessible testID="icon" />);

    expect(getByTestId('icon').props.accessible).toBe(true);
  });

  it('uses aria attributes instead of `accessible` on the web', () => {
    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    try {
      const { getByTestId } = render(<Icon name="location" accessibilityLabel="Ubicación" testID="icon" />);
      const svg = getByTestId('icon', { includeHiddenElements: true });

      expect(svg.props.accessible).toBeUndefined();
      expect(svg.props['aria-label']).toBe('Ubicación');
      expect(svg.props['aria-hidden']).toBe(false);
    } finally {
      Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true });
    }
  });
});
