import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { BackHandler, Linking, Platform, StyleSheet } from 'react-native';
import { sizing } from '@/design-system';
import type { ActiveEmergency } from '../../application/models/EmergencyModels';
import { EmergencyRequestError } from '../../application/models/EmergencyRequestError';
import type { EmergencyRepository } from '../../application/ports/EmergencyRepository';
import { SEARCH_WAIT_MS, UPDATE_INTERVAL_MS } from '../../application/useActiveEmergency';
import { ActiveEmergencyScreen } from './ActiveEmergencyScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const emergency: ActiveEmergency = {
  id: 'emergency-1', code: 'E-0001', status: 'searching', type: 'diabetes', address: 'Calle Ficticia 1',
  // Local time, so the test does not depend on the time zone.
  requestedAt: new Date(2027, 0, 2, 9, 5).toISOString(),
};

async function renderScreen(overrides: Partial<EmergencyRepository> = {}) {
  const cancelEmergency = jest.fn(overrides.cancelEmergency ?? (async () => undefined));
  const repository = { createEmergency: jest.fn(), getActiveEmergency: async () => emergency, ...overrides, cancelEmergency };
  const onClose = jest.fn();
  render(<ActiveEmergencyScreen repository={repository} onClose={onClose} />);
  await act(async () => undefined);
  return { cancelEmergency, onClose };
}

const press = (name: string) => act(async () => { fireEvent.press(screen.getByRole('button', { name })); });
const advance = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });
const header = (name: string) => screen.queryByRole('header', { name });

const SEARCHING = 'Buscando al paramédico más cercano';
const BUSY = 'Todos los paramédicos están ocupados';
const ASK = '¿Cancelar la solicitud?';
const originalOS = Platform.OS;

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  Object.defineProperty(Platform, 'OS', { value: originalOS, configurable: true });
  jest.restoreAllMocks();
  jest.useRealTimers();
});

describe('ActiveEmergencyScreen', () => {
  it('shows the search with what was sent, and that the service is simulated', async () => {
    await renderScreen();

    expect(header(SEARCHING)).toBeTruthy();
    expect(screen.getByText('E-0001')).toBeTruthy();
    expect(screen.getByText('Registramos tu solicitud a las 09:05.')).toBeTruthy();
    expect(screen.getByLabelText('Calle Ficticia 1, enviado')).toBeTruthy();
    expect(screen.getByLabelText('Crisis de diabetes, enviado')).toBeTruthy();
    expect(screen.getByText(/ningún paramédico recibe tu solicitud/)).toBeTruthy();
  });

  it('shows only what was sent when there is no type nor address', async () => {
    await renderScreen({ getActiveEmergency: async () => ({ ...emergency, type: undefined, address: undefined }) });

    expect(screen.getByLabelText('Tu ubicación, enviado')).toBeTruthy();
    expect(screen.getAllByLabelText(/, enviado$/)).toHaveLength(1);
  });

  it('says when it could not update, and removes it once it does', async () => {
    await renderScreen({ getActiveEmergency: jest.fn(async () => emergency).mockResolvedValueOnce(emergency).mockRejectedValueOnce(new EmergencyRequestError('network')) });

    await advance(UPDATE_INTERVAL_MS);
    expect(screen.getByText(/Seguimos intentando/)).toBeTruthy();
    expect(header(SEARCHING)).toBeTruthy();
    await advance(UPDATE_INTERVAL_MS);

    expect(screen.queryByText(/Seguimos intentando/)).toBeNull();
  });

  it('offers the 123 line when every paramedic is busy, and keeps waiting if asked', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await renderScreen();

    await advance(SEARCH_WAIT_MS);
    expect(header(BUSY)).toBeTruthy();
    expect(screen.getByText(/ningún paramédico recibe tu solicitud/)).toBeTruthy();
    await press('Llamar al 123');
    expect(openURL).toHaveBeenCalledWith('tel:123');
    await press('Seguir esperando');

    expect(header(SEARCHING)).toBeTruthy();
  });

  it('cancels only after confirming', async () => {
    const { cancelEmergency, onClose } = await renderScreen();

    await press('Cancelar solicitud');
    expect(header(ASK)).toBeTruthy();
    await press('No, seguir buscando');
    expect(header(SEARCHING)).toBeTruthy();
    expect(cancelEmergency).not.toHaveBeenCalled();

    await press('Cancelar solicitud');
    await press('Sí, cancelar');
    expect(cancelEmergency).toHaveBeenCalledWith('emergency-1');
    expect(header('Emergencia cancelada')).toBeTruthy();
    await press('Volver al inicio');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the answer on screen although the emergency disappears meanwhile', async () => {
    let confirm!: () => void;
    await renderScreen({
      getActiveEmergency: jest.fn(async () => undefined as ActiveEmergency | undefined).mockResolvedValueOnce(emergency),
      cancelEmergency: () => new Promise<void>((resolve) => { confirm = resolve; }),
    });
    await press('Cancelar solicitud');
    await press('Sí, cancelar');

    await advance(UPDATE_INTERVAL_MS);
    expect(header('Cancelando la solicitud')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Llamar al 123' })).toBeTruthy();
    await act(async () => confirm());

    expect(header('Emergencia cancelada')).toBeTruthy();
  });

  it('does not say it was cancelled when that failed, and asks again later', async () => {
    const { cancelEmergency } = await renderScreen({ cancelEmergency: async () => { throw new EmergencyRequestError('network'); } });
    await press('Cancelar solicitud');
    await press('Sí, cancelar');

    expect(header('No pudimos confirmar la cancelación')).toBeTruthy();
    await press('Reintentar');
    expect(cancelEmergency).toHaveBeenCalledTimes(2);
    await press('Volver a la solicitud');
    expect(header(SEARCHING)).toBeTruthy();
    await press('Cancelar solicitud');

    expect(header(ASK)).toBeTruthy();
  });

  it('uses the Android back button to keep the request, and blocks it while cancelling', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    const remove = jest.fn();
    const addEventListener = jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove });
    const pressBack = () => act(async () => { expect((addEventListener.mock.lastCall![1] as () => boolean)()).toBe(true); });
    let confirm!: () => void;
    await renderScreen({ cancelEmergency: () => new Promise<void>((resolve) => { confirm = resolve; }) });
    expect(addEventListener).not.toHaveBeenCalled();

    await press('Cancelar solicitud');
    await pressBack();
    expect(header(SEARCHING)).toBeTruthy();

    await press('Cancelar solicitud');
    await press('Sí, cancelar');
    await pressBack();
    expect(header('Cancelando la solicitud')).toBeTruthy();
    await act(async () => confirm());

    expect(remove).toHaveBeenCalledTimes(addEventListener.mock.calls.length);
  });

  it.each([['network', 'Sin conexión a internet'], ['server', 'Algo salió mal de nuestro lado'], ['unknown', 'Algo salió mal de nuestro lado']] as const)(
    'offers to retry and the 123 line when it cannot load (%s)',
    async (reason, title) => {
      await renderScreen({ getActiveEmergency: jest.fn(async () => emergency).mockRejectedValueOnce(new EmergencyRequestError(reason)) });
      expect(header(title)).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Llamar al 123' })).toBeTruthy();

      await press('Reintentar');

      expect(header(SEARCHING)).toBeTruthy();
    },
  );

  it('offers the 123 line while it loads', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('unsupported'));
    await renderScreen({ getActiveEmergency: () => new Promise(() => undefined) });

    expect(header('Consultando tu solicitud')).toBeTruthy();
    await press('Llamar al 123');

    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
  });

  it('leads home when there is no emergency', async () => {
    const { onClose } = await renderScreen({ getActiveEmergency: async () => undefined });

    expect(header('No tienes una solicitud activa')).toBeTruthy();
    await press('Volver al inicio');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('has touch areas of 44 or more and writes nothing to the console', async () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) => jest.spyOn(console, method).mockImplementation(() => undefined));
    await renderScreen();

    for (const button of screen.getAllByRole('button')) {
      expect(StyleSheet.flatten(button.props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
    }
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });
});
