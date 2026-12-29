import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Linking } from 'react-native';
import { ServiceFailureScreen } from './ServiceFailureScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const buttonLabels = () => screen.getAllByRole('button').map((button) => button.props.accessibilityLabel);

beforeEach(() => {
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
});

afterEach(() => jest.restoreAllMocks());

describe('ServiceFailureScreen', () => {
  it('offers the 123 line first when a patient has no connection', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const onRetry = jest.fn();
    render(<ServiceFailureScreen reason="network" emergencyCall onRetry={onRetry} />);

    expect(screen.getByRole('header', { name: 'Sin conexión a internet' })).toBeTruthy();
    expect(screen.getByText(/la llamada no necesita datos/)).toBeTruthy();
    expect(buttonLabels()).toEqual(['Llamar al 123', 'Reintentar']);

    await act(async () => { fireEvent.press(screen.getByRole('button', { name: 'Llamar al 123' })); });
    fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));

    expect(openURL).toHaveBeenCalledWith('tel:123');
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('offers only a retry when the call does not apply', () => {
    const view = render(<ServiceFailureScreen reason="network" onRetry={jest.fn()} />);
    expect(buttonLabels()).toEqual(['Reintentar']);
    expect(screen.queryByText(/llama/)).toBeNull();

    view.rerender(<ServiceFailureScreen reason="server" onRetry={jest.fn()} />);
    expect(buttonLabels()).toEqual(['Reintentar']);
    expect(screen.queryByText(/llama/)).toBeNull();
  });

  it('retries first after a server error and keeps the 123 line as the way out', () => {
    render(<ServiceFailureScreen reason="server" emergencyCall onRetry={jest.fn()} />);

    expect(screen.getByRole('header', { name: 'Algo salió mal de nuestro lado' })).toBeTruthy();
    expect(buttonLabels()).toEqual(['Reintentar', 'Llamar al 123']);
  });

  it('mentions the active emergency only when there is one', () => {
    const view = render(<ServiceFailureScreen reason="server" onRetry={jest.fn()} />);
    expect(screen.queryByText(/emergencia activa/)).toBeNull();

    view.rerender(<ServiceFailureScreen reason="server" activeEmergency onRetry={jest.fn()} />);
    expect(screen.getByText('No es tu culpa. Tu emergencia activa sigue en curso; solo esta pantalla no cargó.')).toBeTruthy();
  });

  it('keeps the call available while it retries', () => {
    const onRetry = jest.fn();
    render(<ServiceFailureScreen reason="network" emergencyCall retrying onRetry={onRetry} />);

    fireEvent.press(screen.getByRole('button', { name: 'Reintentar', busy: true }));

    expect(onRetry).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Llamar al 123', disabled: false })).toBeTruthy();
  });

  it('says how to call when the device cannot', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('unsupported'));
    render(<ServiceFailureScreen reason="network" emergencyCall onRetry={jest.fn()} />);

    await act(async () => { fireEvent.press(screen.getByRole('button', { name: 'Llamar al 123' })); });

    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
    expect(screen.getByText('Marca 123 desde cualquier teléfono.')).toBeTruthy();
  });
});
