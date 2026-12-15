import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Animated, Platform, StyleSheet, type PressableStateCallbackType, type StyleProp, type ViewStyle } from 'react-native';
import type { ReactTestInstance } from 'react-test-renderer';
import { Toast, type ToastTone } from './Toast';
import { iconNames } from './Icon';
import { colors, motion, opacity } from '../theme';

type ReduceMotionListener = (enabled: boolean) => void;

let reduceMotionListener: ReduceMotionListener | undefined;
const removeListener = jest.fn();

function mockReduceMotion(result: Promise<boolean>) {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockReturnValue(result);
  jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((_event: string, listener: ReduceMotionListener) => {
    reduceMotionListener = listener;
    return { remove: removeListener };
  }) as unknown as typeof AccessibilityInfo.addEventListener);
}

async function renderToast(ui: React.ReactElement) {
  const view = render(ui);
  await act(async () => {});
  return view;
}

function toastStyle(testID = 'toast') {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

beforeEach(() => {
  jest.clearAllMocks();
  reduceMotionListener = undefined;
  removeListener.mockClear();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
  mockReduceMotion(Promise.resolve(false));
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Toast', () => {
  const tones: [ToastTone, string, keyof typeof iconNames][] = [
    ['info', colors.brand600, 'notifications'],
    ['success', colors.ok600, 'success'],
    ['warning', colors.warn600, 'warning'],
    ['error', colors.sos600, 'error'],
  ];

  it.each(tones)('renders the %s tone with its color and default icon', async (tone, background, icon) => {
    const { UNSAFE_getByType } = await renderToast(<Toast tone={tone} title="Mensaje" />);

    expect(UNSAFE_getByType(iconNames[icon]).props.color).toBe(colors.textOnInverse);
    expect(screen.getByTestId('toast-badge').props.style).toEqual(expect.arrayContaining([{ backgroundColor: background }]));
  });

  it('defaults to the info tone on the inverse surface', async () => {
    await renderToast(<Toast title="Mensaje" testID="toast" />);

    expect(toastStyle().backgroundColor).toBe(colors.inverseSurface);
    expect(screen.getByTestId('toast').props.role).toBe('status');
  });

  it('accepts a custom icon', async () => {
    const { UNSAFE_getByType } = await renderToast(<Toast title="Carlos está muy cerca" icon="ambulance" />);

    expect(UNSAFE_getByType(iconNames.ambulance)).toBeTruthy();
  });

  it('shows the title, the optional description, and the action', async () => {
    const onPress = jest.fn();
    await renderToast(<Toast title="Sin conexión" description="Reintentando…" action={{ label: 'Ver', onPress }} />);

    expect(screen.getByText('Sin conexión')).toBeTruthy();
    expect(screen.getByText('Reintentando…')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Ver' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders without description or action', async () => {
    await renderToast(<Toast title="Guardado" tone="success" />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Guardado')).toBeTruthy();
  });

  it('keeps a 44 pt touch target for the action', async () => {
    await renderToast(<Toast title="Mensaje" action={{ label: 'Ver', onPress: jest.fn() }} />);
    const style = StyleSheet.flatten(screen.getByRole('button', { name: 'Ver' }).props.style);

    expect(style.minHeight).toBe(44);
    expect(style.minWidth).toBe(44);
  });

  it('dims the action only while it is pressed', async () => {
    await renderToast(<Toast title="Mensaje" action={{ label: 'Ver', onPress: jest.fn() }} />);
    // The host button receives the resolved style; the Pressable above it keeps the style callback.
    let pressable: ReactTestInstance | null = screen.getByRole('button', { name: 'Ver' });
    while (pressable && typeof pressable.props.style !== 'function') pressable = pressable.parent;
    const resolveStyle = pressable?.props.style as (state: PressableStateCallbackType) => StyleProp<ViewStyle>;

    expect(StyleSheet.flatten(resolveStyle({ pressed: true, hovered: false })).opacity).toBe(opacity.pressed);
    expect(StyleSheet.flatten(resolveStyle({ pressed: false, hovered: false })).opacity).toBeUndefined();
  });

  it('announces its content to screen readers when it appears and when it changes', async () => {
    const view = await renderToast(<Toast title="Sin conexión" description="Reintentando…" />);

    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith('Sin conexión. Reintentando…');

    view.rerender(<Toast title="Conexión restablecida" tone="success" />);
    expect(AccessibilityInfo.announceForAccessibility).toHaveBeenLastCalledWith('Conexión restablecida');
  });

  it('marks errors as alerts', async () => {
    await renderToast(<Toast title="No se pudo enviar" tone="error" testID="toast" />);

    expect(screen.getByTestId('toast').props.role).toBe('alert');
  });

  it('leaves announcements to the role on the web', async () => {
    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    // Without the native driver the entry animation would tick outside act; this test is only about announcements.
    mockReduceMotion(Promise.resolve(true));
    try {
      await renderToast(<Toast title="Mensaje" />);
      expect(AccessibilityInfo.announceForAccessibility).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true });
    }
  });

  it('enters with the motion tokens when motion is allowed', async () => {
    const timing = jest.spyOn(Animated, 'timing');
    await renderToast(<Toast title="Mensaje" testID="toast" />);

    expect(timing).toHaveBeenCalledWith(expect.any(Animated.Value), expect.objectContaining({ toValue: 1, duration: motion.normal }));
  });

  it('appears without animation when reduce motion is enabled', async () => {
    mockReduceMotion(Promise.resolve(true));
    const timing = jest.spyOn(Animated, 'timing');
    await renderToast(<Toast title="Mensaje" testID="toast" />);

    expect(timing).not.toHaveBeenCalled();
    expect(toastStyle().opacity).toBe(1);
    expect(toastStyle().transform).toEqual([{ translateY: 0 }]);
  });

  it('stays hidden until the reduce motion setting is known', () => {
    mockReduceMotion(new Promise<boolean>(() => undefined));
    const timing = jest.spyOn(Animated, 'timing');
    render(<Toast title="Mensaje" testID="toast" />);

    expect(timing).not.toHaveBeenCalled();
    expect(toastStyle().opacity).toBe(0);
  });

  it('treats an unreadable setting as motion allowed', async () => {
    mockReduceMotion(Promise.reject(new Error('unavailable')));
    const timing = jest.spyOn(Animated, 'timing');
    await renderToast(<Toast title="Mensaje" />);

    expect(timing).toHaveBeenCalled();
  });

  it('follows changes to the reduce motion setting while visible', async () => {
    const setValue = jest.spyOn(Animated.Value.prototype, 'setValue');
    const stopAnimation = jest.spyOn(Animated.Value.prototype, 'stopAnimation');
    await renderToast(<Toast title="Mensaje" />);

    act(() => reduceMotionListener?.(true));

    // The entry animation runs on the native driver, so the jump to the final state is checked on the value.
    expect(stopAnimation).toHaveBeenCalled();
    expect(setValue).toHaveBeenLastCalledWith(1);
  });

  it('removes the reduce motion listener and ignores late answers after unmount', async () => {
    let resolve: (enabled: boolean) => void = () => undefined;
    mockReduceMotion(new Promise<boolean>((done) => { resolve = done; }));
    const view = render(<Toast title="Mensaje" />);

    view.unmount();
    await act(async () => resolve(true));

    expect(removeListener).toHaveBeenCalledTimes(1);
  });

  it('ignores a failed setting read that arrives after unmount', async () => {
    let reject: (error: Error) => void = () => undefined;
    mockReduceMotion(new Promise<boolean>((_done, fail) => { reject = fail; }));
    const timing = jest.spyOn(Animated, 'timing');
    const view = render(<Toast title="Mensaje" />);

    view.unmount();
    await act(async () => reject(new Error('unavailable')));

    expect(timing).not.toHaveBeenCalled();
  });
});
