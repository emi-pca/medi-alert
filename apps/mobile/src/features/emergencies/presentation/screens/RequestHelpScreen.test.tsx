import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BackHandler, Linking, Platform, StyleSheet } from 'react-native';
import { sizing } from '@/design-system';
import type { DeviceLocation, LocationRepository } from '@/features/location';
import type { ActiveEmergency, CreatedEmergency } from '../../application/models/EmergencyModels';
import { EmergencyRequestError, type EmergencyRequestFailureReason } from '../../application/models/EmergencyRequestError';
import { RequestHelpScreen, type RequestHelpScreenProps } from './RequestHelpScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const location: DeviceLocation = { latitude: 1, longitude: 2, address: 'Calle Ficticia 1', accuracyMeters: 8 };

const locations = (overrides: Partial<LocationRepository> = {}): LocationRepository => ({
  getAccess: async () => 'granted',
  requestPermission: async () => 'granted',
  getCurrentLocation: async () => location,
  enableServices: async () => undefined,
  openAppSettings: async () => undefined,
  ...overrides,
});

async function renderScreen(createEmergency = jest.fn(async (): Promise<CreatedEmergency> => ({ id: 'emergency-1' })), overrides: Partial<RequestHelpScreenProps> = {}, active?: ActiveEmergency) {
  const onClose = jest.fn();
  const onRequested = jest.fn();
  const repository = { createEmergency, getActiveEmergency: async () => active, cancelEmergency: async () => undefined };
  render(<RequestHelpScreen repository={repository} locationRepository={locations()} createRequestId={() => 'request-1'} onRequested={onRequested} onClose={onClose} {...overrides} />);
  await act(async () => undefined);
  return { createEmergency, onClose, onRequested };
}

const press = (name: string) => act(async () => { fireEvent.press(screen.getByRole('button', { name })); });
const failing = (reason: EmergencyRequestFailureReason) => jest.fn(async (): Promise<CreatedEmergency> => { throw new EmergencyRequestError(reason); });

const originalOS = Platform.OS;
const setOS = (value: string) => Object.defineProperty(Platform, 'OS', { value, configurable: true });

afterEach(() => {
  setOS(originalOS);
  jest.restoreAllMocks();
});

describe('RequestHelpScreen', () => {
  it('sends the chosen type and person with the location', async () => {
    const { createEmergency } = await renderScreen();
    expect(screen.getByText('Calle Ficticia 1')).toBeTruthy();

    fireEvent.press(screen.getByText('Crisis de diabetes'));
    fireEvent.press(screen.getByRole('tab', { name: 'Otra persona' }));
    expect(screen.getByText('Se comparte tu ubicación, sin tu perfil médico.')).toBeTruthy();
    await press('Enviar emergencia');

    expect(createEmergency).toHaveBeenCalledWith({ type: 'diabetes', recipient: 'other', location }, 'request-1');
  });

  it('asks for help without choosing anything', async () => {
    const { createEmergency } = await renderScreen();

    expect(screen.getAllByRole('radio')).toHaveLength(7);
    expect(screen.queryByRole('radio', { checked: true })).toBeNull();
    await press('Enviar emergencia');

    expect(createEmergency).toHaveBeenCalledWith({ type: undefined, recipient: 'self', location }, 'request-1');
  });

  it('marks the chosen type and person for screen readers, and lets them change', async () => {
    await renderScreen();

    fireEvent.press(screen.getByText('No responde'));
    fireEvent.press(screen.getByText('Otro / No sé'));
    fireEvent.press(screen.getByRole('tab', { name: 'Otra persona' }));
    fireEvent.press(screen.getByRole('tab', { name: 'Para mí' }));

    expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(1);
    expect(screen.getByRole('tab', { selected: true, name: 'Para mí' })).toBeTruthy();
  });

  it('leads to the search once the request is sent, and not before', async () => {
    const { onRequested, onClose } = await renderScreen();
    expect(onRequested).not.toHaveBeenCalled();

    await press('Enviar emergencia');

    expect(onRequested).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Enviar emergencia' })).toBeNull();
  });

  it('leads to the emergency already in progress instead of creating another', async () => {
    const { createEmergency, onRequested } = await renderScreen(undefined, {}, { id: 'emergency-1', code: 'E-0001', status: 'searching', requestedAt: '2027-01-02T15:00:00.000Z' });

    expect(onRequested).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Enviar emergencia' })).toBeNull();
    expect(createEmergency).not.toHaveBeenCalled();
  });

  it.each([
    ['is still unknown', () => new Promise<undefined>(() => undefined)],
    ['cannot be known', async () => { throw new EmergencyRequestError('network'); }],
  ])('lets the person ask for help when an emergency in progress %s', async (_case, getActiveEmergency) => {
    const createEmergency = jest.fn(async () => ({ id: 'emergency-1' }));
    await renderScreen(undefined, { repository: { createEmergency, getActiveEmergency, cancelEmergency: async () => undefined } });

    await press('Enviar emergencia');

    expect(createEmergency).toHaveBeenCalledTimes(1);
  });

  it('sends once, blocks the way back and keeps the 123 line while sending', async () => {
    const remove = jest.fn();
    const addEventListener = jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove });
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    let finish!: (value: CreatedEmergency) => void;
    const { createEmergency } = await renderScreen(jest.fn(() => new Promise<CreatedEmergency>((resolve) => { finish = resolve; })));
    setOS('android');
    expect(addEventListener).not.toHaveBeenCalled();
    const button = screen.getByRole('button', { name: 'Enviar emergencia' });

    await act(async () => { fireEvent.press(button); fireEvent.press(button); });

    expect(createEmergency).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Enviar emergencia' }).props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    expect(screen.queryByRole('button', { name: 'Volver' })).toBeNull();
    expect((addEventListener.mock.calls[0][1] as () => boolean)()).toBe(true);
    await press('¿Sin internet? Llama al 123');
    expect(openURL).toHaveBeenCalledWith('tel:123');

    await act(async () => finish({ id: 'emergency-1' }));
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('does not use the Android back button on other platforms', async () => {
    setOS('web');
    const addEventListener = jest.spyOn(BackHandler, 'addEventListener');
    await renderScreen(jest.fn(() => new Promise<CreatedEmergency>(() => undefined)));

    await press('Enviar emergencia');

    expect(addEventListener).not.toHaveBeenCalled();
  });

  it.each(['network', 'server', 'unknown'] as const)('offers to retry and to call after a %s failure', async (reason) => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const createEmergency = failing(reason);
    const { onClose } = await renderScreen(createEmergency);
    await press('Enviar emergencia');

    expect(screen.getByRole('header', { name: 'No se pudo enviar la emergencia' })).toBeTruthy();
    expect(screen.getAllByRole('button').map((button) => button.props.accessibilityLabel)).toEqual(
      reason === 'network' ? ['Volver', 'Llamar al 123', 'Reintentar ahora'] : ['Volver', 'Reintentar ahora', 'Llamar al 123'],
    );
    await press('Llamar al 123');
    await press('Reintentar ahora');
    await press('Volver');

    expect(openURL).toHaveBeenCalledWith('tel:123');
    expect(createEmergency.mock.calls[1]).toEqual(createEmergency.mock.calls[0]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the failure and the call on screen while it retries', async () => {
    const createEmergency = failing('server').mockRejectedValueOnce(new EmergencyRequestError('server')).mockReturnValueOnce(new Promise(() => undefined));
    await renderScreen(createEmergency);
    await press('Enviar emergencia');
    await press('Reintentar ahora');

    expect(screen.getByRole('button', { name: 'Reintentar ahora' }).props.accessibilityState).toMatchObject({ busy: true });
    expect(screen.getByRole('button', { name: 'Llamar al 123' }).props.accessibilityState).toMatchObject({ disabled: false });
    expect(screen.queryByRole('button', { name: 'Volver' })).toBeNull();
  });

  it.each([
    ['undetermined', 'Activa tu ubicación'],
    ['denied', 'Sin permiso de ubicación'],
    ['servicesOff', 'El GPS está desactivado'],
  ] as const)('cannot be sent without location (%s)', async (access, title) => {
    const { onClose } = await renderScreen(undefined, { locationRepository: locations({ getAccess: async () => access }) });

    expect(screen.getByRole('header', { name: title })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Enviar emergencia' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Llamar al 123' })).toBeTruthy();
    await press('Volver');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('opens the form once the location is allowed, even if its address is unknown', async () => {
    const getCurrentLocation = async () => ({ ...location, address: undefined });
    await renderScreen(undefined, { locationRepository: locations({ getAccess: async () => 'undetermined', getCurrentLocation }) });

    await press('Continuar');

    expect(screen.getByText('Tu ubicación actual · 8 m')).toBeTruthy();
  });

  it('says how to call when the device cannot, before and after a failure', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('unsupported'));
    await renderScreen(failing('server'));

    await press('¿Sin internet? Llama al 123');
    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
    await press('Enviar emergencia');
    expect(screen.queryByText('No pudimos abrir el teléfono')).toBeNull();
    await press('Llamar al 123');
    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
  });

  it('has touch areas of 44 or more', async () => {
    await renderScreen();

    for (const role of ['radio', 'tab', 'button'] as const) {
      for (const control of screen.getAllByRole(role)) {
        expect(StyleSheet.flatten(control.props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
      }
    }
  });

  it('writes nothing to the console', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) => jest.spyOn(console, method).mockImplementation(() => undefined));
    await renderScreen(failing('server'));
    await press('Enviar emergencia');
    await press('Reintentar ahora');

    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });
});
