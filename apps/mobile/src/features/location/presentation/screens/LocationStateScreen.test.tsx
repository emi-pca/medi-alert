import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BackHandler, Linking, Platform } from 'react-native';
import type { DeviceLocationControls } from '../../application/useDeviceLocation';
import type { LocationState } from '../../application/state/LocationState';
import { LocationStateScreen } from './LocationStateScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const originalOS = Platform.OS;
const setOS = (value: string) => Object.defineProperty(Platform, 'OS', { value, configurable: true });

function renderState(status: Exclude<LocationState['status'], 'ready'>) {
  const controls = {
    state: { status },
    requestPermission: jest.fn(async () => undefined),
    enableServices: jest.fn(async () => undefined),
    openAppSettings: jest.fn(async () => undefined),
    retry: jest.fn(async () => undefined),
  } satisfies DeviceLocationControls;
  const onBack = jest.fn();
  const view = render(<LocationStateScreen location={controls} onBack={onBack} />);
  return { ...view, controls, onBack };
}

const press = (name: string) => act(async () => { fireEvent.press(screen.getByRole('button', { name })); });

afterEach(() => {
  setOS(originalOS);
  jest.restoreAllMocks();
});

describe('LocationStateScreen', () => {
  it('explains what the location is for before the system asks', async () => {
    const { controls } = renderState('permissionNeeded');

    expect(screen.getByRole('header', { name: 'Activa tu ubicación' })).toBeTruthy();
    expect(screen.getByText(/para que el paramédico llegue a donde estás/)).toBeTruthy();
    expect(controls.requestPermission).not.toHaveBeenCalled();
    await press('Continuar');

    expect(controls.requestPermission).toHaveBeenCalledTimes(1);
  });

  it.each([['ios', /Privacidad › Ubicación|toca Ubicación/], ['android', /Permisos › Ubicación/]])('says how to give a denied permission on %s', async (os, path) => {
    setOS(os);
    const { controls } = renderState('permissionDenied');

    expect(screen.getByRole('header', { name: 'Sin permiso de ubicación' })).toBeTruthy();
    expect(screen.getByText(path)).toBeTruthy();
    await press('Abrir Ajustes');

    expect(controls.openAppSettings).toHaveBeenCalledTimes(1);
  });

  it('says how to turn on the GPS, with the path that iOS does not open', async () => {
    setOS('ios');
    const { controls, unmount } = renderState('servicesOff');
    expect(screen.getByRole('header', { name: 'El GPS está desactivado' })).toBeTruthy();
    expect(screen.getByText(/Ajustes › Privacidad › Ubicación/)).toBeTruthy();
    await press('Activar ubicación');
    expect(controls.enableServices).toHaveBeenCalledTimes(1);
    unmount();

    setOS('android');
    renderState('servicesOff');
    expect(screen.queryByText(/Ajustes › Privacidad/)).toBeNull();
  });

  it.each(['checking', 'locating'] as const)('shows that it is getting the location while %s', (status) => {
    renderState(status);

    expect(screen.getByRole('header', { name: 'Obteniendo tu ubicación' })).toBeTruthy();
    expect(screen.getByRole('progressbar')).toBeTruthy();
  });

  it('offers another try when the location was not found', async () => {
    const { controls } = renderState('notFound');

    expect(screen.getByRole('header', { name: 'No encontramos tu ubicación' })).toBeTruthy();
    await press('Reintentar');

    expect(controls.retry).toHaveBeenCalledTimes(1);
  });

  it.each(['permissionNeeded', 'permissionDenied', 'servicesOff', 'locating', 'notFound'] as const)('offers the 123 line and the way back in %s', async (status) => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const { onBack } = renderState(status);

    await press('Llamar al 123');
    await press('Volver');

    expect(openURL).toHaveBeenCalledWith('tel:123');
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('says how to call when the device cannot', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('unsupported'));
    renderState('notFound');

    await press('Llamar al 123');

    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
  });

  it('goes back with the Android button instead of leaving the app', () => {
    setOS('android');
    const remove = jest.fn();
    const addEventListener = jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove });
    const { onBack, unmount } = renderState('notFound');

    const pressBack = addEventListener.mock.calls[0][1] as () => boolean;
    expect(pressBack()).toBe(true);
    expect(onBack).toHaveBeenCalledTimes(1);
    unmount();

    expect(remove).toHaveBeenCalledTimes(1);
  });
});
