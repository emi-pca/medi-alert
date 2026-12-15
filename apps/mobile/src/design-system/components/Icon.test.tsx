import { render } from '@testing-library/react-native';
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
});
