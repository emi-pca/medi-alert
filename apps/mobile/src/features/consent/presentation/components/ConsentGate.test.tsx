import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Linking, StyleSheet, TextInput } from 'react-native';
import { sizing } from '@/design-system';
import { ConsentError } from '../../application/models/ConsentError';
import type { ConsentRepository } from '../../application/ports/ConsentRepository';
import { consentNotice } from '../content/consentNotice';
import { ConsentGate } from './ConsentGate';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const accepted = { id: 'consent-1', version: consentNotice.version, acceptedAt: '2026-12-29T20:00:00.000Z' };

function renderGate(accept: ConsentRepository['accept'] = async () => accepted) {
  const repository = { accept: jest.fn(accept) };
  const onExit = jest.fn();
  render(<ConsentGate repository={repository} onExit={onExit}><TextInput testID="personal-data" /></ConsentGate>);
  return { repository, onExit };
}

const press = (name: string) => act(async () => { fireEvent.press(screen.getByRole('button', { name })); });

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => undefined);
});

afterEach(() => jest.restoreAllMocks());

describe('ConsentGate', () => {
  it('shows the notice first, with no field to fill in', () => {
    renderGate();

    expect(screen.getByRole('header', { name: consentNotice.title })).toBeTruthy();
    consentNotice.sections.forEach(({ heading, body }) => {
      expect(screen.getByRole('header', { name: heading })).toBeTruthy();
      expect(screen.getByText(body)).toBeTruthy();
    });
    expect(screen.queryByTestId('personal-data')).toBeNull();
  });

  it('opens the form once the acceptance is registered', async () => {
    const { repository } = renderGate();

    await press('Acepto y continuar');

    expect(repository.accept).toHaveBeenCalledWith(consentNotice.version);
    expect(screen.getByTestId('personal-data')).toBeTruthy();
    expect(screen.queryByRole('header', { name: consentNotice.title })).toBeNull();
  });

  it('keeps the form closed and both actions blocked while it is registered', async () => {
    renderGate(() => new Promise(() => undefined));

    await press('Acepto y continuar');

    expect(screen.getByRole('button', { name: 'Acepto y continuar', busy: true })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'No acepto', disabled: true })).toBeTruthy();
    expect(screen.queryByTestId('personal-data')).toBeNull();
  });

  it.each([
    ['network', 'Sin conexión a internet'],
    ['server', 'El servidor no responde'],
    ['unknown', 'No pudimos registrar tu respuesta'],
  ] as const)('keeps the form closed after a %s failure and retries', async (reason, message) => {
    const accept = jest.fn(async () => accepted).mockRejectedValueOnce(new ConsentError(reason));
    renderGate(accept);

    await press('Acepto y continuar');
    expect(screen.getByText(message)).toBeTruthy();
    expect(screen.queryByTestId('personal-data')).toBeNull();

    await press('Reintentar');
    expect(screen.getByTestId('personal-data')).toBeTruthy();
  });

  it('collects nothing after declining and still offers the 123 line', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const { repository } = renderGate();

    await press('No acepto');
    expect(screen.getByRole('header', { name: 'No guardamos tus datos' })).toBeTruthy();
    expect(screen.queryByTestId('personal-data')).toBeNull();

    await press('Llamar al 123');
    expect(openURL).toHaveBeenCalledWith('tel:123');
    expect(repository.accept).not.toHaveBeenCalled();
  });

  it('says how to call when the device cannot', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('unsupported'));
    renderGate();

    await press('No acepto');
    await press('Llamar al 123');

    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
  });

  it('lets the person read the notice again after declining', async () => {
    renderGate();

    await press('No acepto');
    await press('Leer de nuevo');

    expect(screen.getByRole('button', { name: 'Acepto y continuar' })).toBeTruthy();
  });

  it('can be left from the notice and after declining', async () => {
    const { onExit } = renderGate();

    await press('Volver');
    await press('No acepto');
    await press('Volver');

    expect(onExit).toHaveBeenCalledTimes(2);
  });

  it('gives both answers a large enough touch target', () => {
    renderGate();

    ['Acepto y continuar', 'No acepto', 'Volver'].forEach((name) => {
      expect(StyleSheet.flatten(screen.getByRole('button', { name }).props.style).minHeight).toBeGreaterThanOrEqual(sizing.touchTarget);
    });
  });
});

describe('consentNotice', () => {
  it('covers what Ley 1581 asks to inform', () => {
    const text = [consentNotice.intro, ...consentNotice.sections.map(({ heading, body }) => `${heading} ${body}`)].join(' ');

    ['Responsable', 'Para qué', 'salud', 'opcional', 'derechos', 'revocar', 'representante legal', 'Ley 1581 de 2012'].forEach((topic) => {
      expect(text).toContain(topic);
    });
  });
});
