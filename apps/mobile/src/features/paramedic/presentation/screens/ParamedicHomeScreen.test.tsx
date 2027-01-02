import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { sizing } from '@/design-system';
import { AvailabilityError } from '../../application/models/AvailabilityError';
import type { AvailabilityRepository } from '../../application/ports/AvailabilityRepository';
import { ParamedicHomeScreen } from './ParamedicHomeScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const LIST_PLACEHOLDER = 'Las emergencias cercanas aparecerán aquí.';
const availabilitySwitch = () => screen.getByRole('switch', { name: 'Disponible para emergencias' });

async function setup(overrides: Partial<AvailabilityRepository> = {}, onSignOut: () => Promise<void> = async () => undefined) {
  const repository = {
    getAvailability: jest.fn(overrides.getAvailability ?? (async () => true)),
    updateAvailability: jest.fn(overrides.updateAvailability ?? (async () => undefined)),
  };
  render(<ParamedicHomeScreen availabilityRepository={repository} onSignOut={onSignOut} />);
  await act(async () => undefined);
  return repository;
}

describe('ParamedicHomeScreen', () => {
  it('shows the title and that the paramedic receives emergencies', async () => {
    await setup();

    expect(screen.getByRole('header', { name: 'Emergencias' })).toBeTruthy();
    expect(screen.getByText('Disponible')).toBeTruthy();
    expect(screen.getByText('Recibes emergencias cercanas')).toBeTruthy();
    expect(screen.getByText(LIST_PLACEHOLDER)).toBeTruthy();
    expect(availabilitySwitch().props.accessibilityState).toMatchObject({ checked: true, disabled: false });
    expect(StyleSheet.flatten(availabilitySwitch().props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
  });

  it('opens out of service, without the list, when the paramedic is not available', async () => {
    await setup({ getAvailability: async () => false });

    expect(screen.getByText('No disponible')).toBeTruthy();
    expect(screen.getByText('No recibirás alertas nuevas')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Estás fuera de servicio' })).toBeTruthy();
    expect(screen.queryByText(LIST_PLACEHOLDER)).toBeNull();
  });

  it('registers the paramedic as available and says so only after the confirmation', async () => {
    let confirm!: () => void;
    const repository = await setup({
      getAvailability: async () => false,
      updateAvailability: () => new Promise<void>((resolve) => { confirm = resolve; }),
    });

    fireEvent.press(availabilitySwitch());
    expect(repository.updateAvailability).toHaveBeenCalledWith(true);
    expect(availabilitySwitch().props.accessibilityState).toMatchObject({ checked: true, disabled: true });
    expect(screen.queryByText('Recibes emergencias cercanas')).toBeNull();
    await act(async () => confirm());

    expect(screen.getByText('Recibes emergencias cercanas')).toBeTruthy();
    expect(availabilitySwitch().props.accessibilityState).toMatchObject({ checked: true, disabled: false });
  });

  it('goes back and shows the error when the change fails, then retries it', async () => {
    const repository = await setup({
      updateAvailability: jest.fn(async () => undefined).mockRejectedValueOnce(new AvailabilityError('network')),
    });

    await act(async () => fireEvent.press(availabilitySwitch()));
    expect(availabilitySwitch().props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByText('Sigues disponible')).toBeTruthy();
    expect(screen.getByText('No pudimos guardar el cambio. Revisa tu conexión e inténtalo de nuevo.')).toBeTruthy();

    await act(async () => fireEvent.press(screen.getByRole('button', { name: 'Reintentar' })));
    expect(repository.updateAvailability.mock.calls).toEqual([[false], [false]]);
    expect(screen.queryByText('Sigues disponible')).toBeNull();
    expect(screen.getByText('Estás fuera de servicio')).toBeTruthy();
  });

  it('says that the paramedic is still not available when turning it on fails', async () => {
    await setup({ getAvailability: async () => false, updateAvailability: async () => { throw new AvailabilityError('server'); } });

    await act(async () => fireEvent.press(availabilitySwitch()));

    expect(screen.getByText('Sigues no disponible')).toBeTruthy();
    expect(screen.getByText('No pudimos guardar el cambio. Inténtalo de nuevo en unos minutos.')).toBeTruthy();
  });

  it('does not show a switch until the availability is known', async () => {
    let answer!: (available: boolean) => void;
    const getAvailability = jest.fn(() => new Promise<boolean>((resolve) => { answer = resolve; })).mockRejectedValueOnce(new AvailabilityError('network'));
    await setup({ getAvailability });
    expect(screen.getByText('No pudimos cargar tu disponibilidad')).toBeTruthy();
    expect(screen.queryByRole('switch')).toBeNull();

    fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    expect(screen.getByRole('progressbar', { name: 'Cargando tu disponibilidad' })).toBeTruthy();
    expect(screen.queryByRole('switch')).toBeNull();
    await act(async () => answer(false));

    expect(availabilitySwitch().props.accessibilityState).toMatchObject({ checked: false });
  });

  it('signs out with a large enough button that shows it is busy meanwhile', async () => {
    let finish!: () => void;
    const onSignOut = jest.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    await setup({}, onSignOut);
    const button = screen.getByRole('button', { name: 'Cerrar sesión' });
    expect(StyleSheet.flatten(button.props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);

    fireEvent.press(button);

    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Cerrar sesión' }).props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Cerrar sesión' }).props.accessibilityState).toMatchObject({ busy: false });
  });
});
