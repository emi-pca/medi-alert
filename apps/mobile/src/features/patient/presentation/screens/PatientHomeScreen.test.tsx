import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { Linking, StyleSheet } from 'react-native';
import { colors, sizing } from '@/design-system';
import type { MedicalProfile, PatientLocation } from '../../application/models/PatientHomeModels';
import { PatientHomeScreen, type PatientHomeScreenProps } from './PatientHomeScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const location: PatientLocation = { address: 'Calle Ficticia 1', accuracyMeters: 8 };
const profile: MedicalProfile = { bloodType: 'O+', conditions: ['Condición A'], allergies: [] };

async function renderHome(overrides: Partial<PatientHomeScreenProps> = {}) {
  const props: PatientHomeScreenProps = {
    firstName: 'Persona',
    locationRepository: { getCurrentLocation: jest.fn(async () => location) },
    medicalProfileRepository: { getMedicalProfile: jest.fn(async () => profile) },
    onSignOut: jest.fn(async () => undefined),
    ...overrides,
  };
  render(<PatientHomeScreen {...props} />);
  await act(async () => undefined);
  return props;
}

const press = (name: string) => act(async () => { fireEvent.press(screen.getByRole('button', { name })); });

/** Every color of the rendered tree, icons included. */
function renderedColors(node: ReturnType<typeof screen.toJSON> | string = screen.toJSON()): string[] {
  if (!node || typeof node === 'string') return [];
  if (Array.isArray(node)) return node.flatMap((child) => renderedColors(child));
  const style = (StyleSheet.flatten(node.props.style) ?? {}) as Record<string, unknown>;
  const own = [node.props.color, node.props.stroke, style.color, style.backgroundColor, style.borderColor];
  return [...own.filter((value): value is string => typeof value === 'string'), ...(node.children ?? []).flatMap((child) => renderedColors(child as never))];
}

const reds: string[] = [colors.sos50, colors.sos100, colors.sos500, colors.sos600, colors.sos700];

afterEach(() => jest.restoreAllMocks());

describe('PatientHomeScreen', () => {
  it('greets the patient by first name as the screen header', async () => {
    await renderHome();

    expect(screen.getByRole('header', { name: 'Hola, Persona' })).toBeTruthy();
  });

  it('shows the SOS, the location and the medical profile summary', async () => {
    await renderHome();

    expect(StyleSheet.flatten(screen.getByRole('button', { name: 'SOS. Llamar al 123' }).props.style).minHeight).toBeGreaterThanOrEqual(sizing.buttonLarge);
    expect(screen.getByText('Calle Ficticia 1')).toBeTruthy();
    expect(screen.getByText('Ubicación precisa · 8 m')).toBeTruthy();
    expect(screen.getByText('Perfil médico listo')).toBeTruthy();
    expect(screen.getByText('O+ · Condición A · Alergias: Ninguna')).toBeTruthy();
  });

  it('says when the location is only approximate', async () => {
    await renderHome({ locationRepository: { getCurrentLocation: async () => ({ ...location, accuracyMeters: 120 }) } });

    expect(screen.getByText('Ubicación aproximada · 120 m')).toBeTruthy();
  });

  it('lists the allergies and skips what the profile does not have', async () => {
    await renderHome({ medicalProfileRepository: { getMedicalProfile: async () => ({ conditions: [], allergies: ['Alergia A', 'Alergia B'] }) } });

    expect(screen.getByText('Alergias: Alergia A, Alergia B')).toBeTruthy();
  });

  it('explains that help does not need a medical profile when there is none', async () => {
    await renderHome({ medicalProfileRepository: { getMedicalProfile: async () => undefined } });

    expect(screen.getByText('Aún no tienes perfil médico')).toBeTruthy();
    expect(screen.getByText('Puedes pedir ayuda sin él.')).toBeTruthy();
  });

  it.each(['SOS. Llamar al 123', '¿Sin internet? Llama al 123'])('opens the phone app with "%s" while nothing has loaded', async (name) => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    await renderHome({
      locationRepository: { getCurrentLocation: () => new Promise(() => undefined) },
      medicalProfileRepository: { getMedicalProfile: () => new Promise(() => undefined) },
    });

    await press(name);

    expect(openURL).toHaveBeenCalledWith('tel:123');
  });

  it('keeps the SOS and the 123 line without connection, and retries each part', async () => {
    const getCurrentLocation = jest.fn(async () => location).mockRejectedValueOnce(new Error('offline'));
    const getMedicalProfile = jest.fn(async () => profile as MedicalProfile | undefined).mockRejectedValueOnce(new Error('offline'));
    await renderHome({ locationRepository: { getCurrentLocation }, medicalProfileRepository: { getMedicalProfile } });

    expect(screen.getByRole('button', { name: 'SOS. Llamar al 123' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '¿Sin internet? Llama al 123' })).toBeTruthy();
    expect(screen.getByText('No encontramos tu ubicación')).toBeTruthy();
    expect(screen.getByText('No pudimos cargar tu perfil médico')).toBeTruthy();

    await press('Reintentar ubicación');
    await press('Reintentar perfil médico');

    expect(screen.getByText('Calle Ficticia 1')).toBeTruthy();
    expect(screen.getByText('Perfil médico listo')).toBeTruthy();
  });

  it('says how to call when the device cannot', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('unsupported'));
    await renderHome();

    await press('SOS. Llamar al 123');

    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
  });

  it('uses red only in the SOS, also when something fails', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('unsupported'));
    await renderHome({ locationRepository: { getCurrentLocation: async () => { throw new Error('offline'); } } });
    await press('SOS. Llamar al 123');

    const found = renderedColors().filter((color) => reds.includes(color));

    expect(found.sort()).toEqual([colors.sos50, colors.sos600].sort());
    expect(within(screen.getByTestId('sos-button')).getByRole('button')).toBeTruthy();
  });

  it('signs out with a large enough button that shows it is busy meanwhile', async () => {
    let finish!: () => void;
    const onSignOut = jest.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    await renderHome({ onSignOut });
    const button = screen.getByRole('button', { name: 'Cerrar sesión' });
    expect(StyleSheet.flatten(button.props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);

    fireEvent.press(button);

    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Cerrar sesión' }).props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Cerrar sesión' }).props.accessibilityState).toMatchObject({ busy: false });
  });
});
