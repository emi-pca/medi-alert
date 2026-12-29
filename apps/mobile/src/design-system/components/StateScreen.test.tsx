import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Platform, StyleSheet, Text } from 'react-native';
import { colors, sizing } from '../theme';
import { iconNames } from './Icon';
import { StateScreen, type StateScreenTone } from './StateScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const base = { icon: 'wifiOff', title: 'Título', description: 'Descripción.' } as const;
const styleOf = (name: string) => StyleSheet.flatten(screen.getByRole('button', { name }).props.style);

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
});

afterEach(() => jest.restoreAllMocks());

describe('StateScreen', () => {
  it('shows the title as a header, the description and both actions', () => {
    const onPrimary = jest.fn();
    const onSecondary = jest.fn();
    render(<StateScreen {...base} primary={{ label: 'Primera', onPress: onPrimary }} secondary={{ label: 'Segunda', onPress: onSecondary }} />);

    expect(screen.getByRole('header', { name: 'Título' })).toBeTruthy();
    expect(screen.getByText('Descripción.')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Primera' }));
    fireEvent.press(screen.getByRole('button', { name: 'Segunda' }));

    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
    expect(styleOf('Primera').minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
    expect(styleOf('Segunda').minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
  });

  it.each<[StateScreenTone | undefined, string, string]>([
    [undefined, colors.ink100, colors.ink600],
    ['neutral', colors.ink100, colors.ink600],
    ['info', colors.brand50, colors.brand600],
    ['warning', colors.warn50, colors.warn600],
    ['error', colors.sos50, colors.sos600],
  ])('colors the badge for the %s tone', (tone, background, icon) => {
    const { UNSAFE_getByType } = render(<StateScreen {...base} tone={tone} primary={{ label: 'Primera', onPress: jest.fn() }} />);

    expect(StyleSheet.flatten(screen.getByTestId('state-screen-badge').props.style).backgroundColor).toBe(background);
    expect(UNSAFE_getByType(iconNames.wifiOff).props.color).toBe(icon);
  });

  it('shows progress in place of the icon while busy', () => {
    const { UNSAFE_queryByType } = render(<StateScreen {...base} busy primary={{ label: 'Primera', onPress: jest.fn() }} />);

    expect(screen.getByRole('progressbar', { name: 'Título', busy: true })).toBeTruthy();
    expect(UNSAFE_queryByType(iconNames.wifiOff)).toBeNull();
  });

  it('shows the header when there is one', () => {
    render(<StateScreen {...base} header={<Text>Barra</Text>} primary={{ label: 'Primera', onPress: jest.fn() }} />);

    expect(screen.getByText('Barra')).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('keeps the emergency color for emergency actions only', () => {
    const view = render(<StateScreen {...base} primary={{ label: 'Primera', onPress: jest.fn() }} />);
    expect(styleOf('Primera').backgroundColor).toBe(colors.primaryAction);
    expect(screen.getAllByRole('button')).toHaveLength(1);

    view.rerender(<StateScreen {...base} primary={{ label: 'Primera', onPress: jest.fn(), variant: 'emergency' }} />);
    expect(styleOf('Primera').backgroundColor).toBe(colors.emergency);
  });

  it('blocks an action while it is loading and keeps the other one available', () => {
    const onPrimary = jest.fn();
    const onSecondary = jest.fn();
    render(<StateScreen {...base} primary={{ label: 'Primera', onPress: onPrimary }} secondary={{ label: 'Segunda', onPress: onSecondary, loading: true }} />);

    fireEvent.press(screen.getByRole('button', { name: 'Primera' }));
    fireEvent.press(screen.getByRole('button', { name: 'Segunda', busy: true }));

    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).not.toHaveBeenCalled();
  });

  it('is announced when it appears and when its message changes, not on every render', () => {
    const view = render(<StateScreen {...base} primary={{ label: 'Primera', onPress: jest.fn() }} />);
    view.rerender(<StateScreen {...base} primary={{ label: 'Primera', onPress: jest.fn(), loading: true }} />);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledTimes(1);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Título. Descripción.');

    view.rerender(<StateScreen {...base} title="Otro" primary={{ label: 'Primera', onPress: jest.fn() }} />);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenLastCalledWith('Otro. Descripción.');
  });

  it('does not use the native announcement on the web', () => {
    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    try {
      render(<StateScreen {...base} primary={{ label: 'Primera', onPress: jest.fn() }} />);
      expect(AccessibilityInfo.announceForAccessibility).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true });
    }
  });
});
