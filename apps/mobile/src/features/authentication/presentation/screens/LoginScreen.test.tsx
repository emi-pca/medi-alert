import { Linking, StyleSheet } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { sizing } from '@/design-system';
import type { AccountRole, SignInCredentials, SignedInAccount } from '../../application/models/AuthModels';
import { SignInError } from '../../application/models/SignInError';
import type { AuthRepository } from '../../application/ports/AuthRepository';
import LoginScreen from './LoginScreen';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

const account = (role: AccountRole): SignedInAccount => ({
  user: { id: 'id-1', firstName: 'Persona', lastName: 'De Prueba', role },
  tokens: { accessToken: 'access', idToken: 'id', refreshToken: 'refresh', accessTokenExpiresAt: '2099-01-01T00:00:00.000Z' },
});

function createRepository(...outcomes: (SignedInAccount | SignInError)[]): AuthRepository {
  const signIn = jest.fn<Promise<SignedInAccount>, [SignInCredentials]>();
  outcomes.forEach((outcome) => {
    if (outcome instanceof SignInError) signIn.mockRejectedValueOnce(outcome);
    else signIn.mockResolvedValueOnce(outcome);
  });
  return { signIn };
}

function fillForm(documentNumber = '1000000001', password = 'Prueba123') {
  fireEvent.changeText(screen.getByLabelText('Número de documento'), documentNumber);
  fireEvent.changeText(screen.getByLabelText('Contraseña'), password);
}

async function pressSignIn() {
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Iniciar sesión' }));
  });
}

describe('LoginScreen', () => {
  it('validates the form locally without calling the repository', async () => {
    const repository = createRepository();
    render(<LoginScreen repository={repository} onSignedIn={jest.fn()} />);

    await pressSignIn();

    expect(screen.getByText('Ingresa tu número de documento')).toBeTruthy();
    expect(screen.getByText('Ingresa tu contraseña')).toBeTruthy();
    expect(repository.signIn).not.toHaveBeenCalled();
  });

  it('signs in through the repository with the selected role and document, and hands over the session once', async () => {
    const repository = createRepository(account('paramedic'));
    const onSignedIn = jest.fn();
    render(<LoginScreen repository={repository} onSignedIn={onSignedIn} />);

    fireEvent.press(screen.getByRole('tab', { name: 'Paramédico' }));
    fillForm('2000000001');
    await pressSignIn();

    expect(repository.signIn).toHaveBeenCalledWith({ role: 'paramedic', documentType: 'CC', documentNumber: '2000000001', password: 'Prueba123' });
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect(onSignedIn).toHaveBeenCalledWith(account('paramedic'));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('calls the 123 line without a session or a connection', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(true).mockRejectedValueOnce(new Error('unsupported'));
    const repository = createRepository();
    render(<LoginScreen repository={repository} onSignedIn={jest.fn()} />);
    const pressCall = () => act(async () => { fireEvent.press(screen.getByRole('button', { name: '¿Tienes una emergencia? Llama al 123' })); });

    await pressCall();
    expect(openURL).toHaveBeenCalledWith('tel:123');
    expect(repository.signIn).not.toHaveBeenCalled();

    await pressCall();
    expect(screen.getByText('No pudimos abrir el teléfono')).toBeTruthy();
    openURL.mockRestore();
  });

  it('sends the document type chosen in the picker', async () => {
    const repository = createRepository(account('patient'));
    render(<LoginScreen repository={repository} onSignedIn={jest.fn()} />);

    fireEvent.press(screen.getByRole('button', { name: 'Tipo de documento: CC' }));
    fireEvent.press(screen.getByRole('button', { name: 'TI' }));
    fillForm();
    await pressSignIn();

    expect(repository.signIn).toHaveBeenCalledWith(expect.objectContaining({ documentType: 'TI' }));
  });

  it('shows one message for wrong credentials and clears it when the form changes', async () => {
    render(<LoginScreen repository={createRepository(new SignInError('invalidCredentials'))} onSignedIn={jest.fn()} />);

    fillForm();
    await pressSignIn();

    expect(screen.getByText('Documento o contraseña incorrectos')).toBeTruthy();
    expect(screen.queryByText('Reintentar')).toBeNull();
    fireEvent.changeText(screen.getByLabelText('Contraseña'), 'Prueba1234');
    expect(screen.queryByText('Documento o contraseña incorrectos')).toBeNull();
  });

  it.each([
    ['roleMismatch', 'Esta cuenta no es de paciente. Revisa el rol seleccionado.'],
    ['roleNotSupported', 'Esta cuenta no tiene acceso a la app.'],
  ] as const)('explains a %s rejection under the document', async (reason, message) => {
    render(<LoginScreen repository={createRepository(new SignInError(reason))} onSignedIn={jest.fn()} />);

    fillForm();
    await pressSignIn();

    expect(screen.getByText(message)).toBeTruthy();
  });

  it.each([
    ['network', 'Sin conexión a internet'],
    ['server', 'El servidor no responde'],
    ['unknown', 'No pudimos iniciar sesión'],
  ] as const)('shows the %s state and retries with the same data', async (reason, title) => {
    const repository = createRepository(new SignInError(reason), account('patient'));
    const onSignedIn = jest.fn();
    render(<LoginScreen repository={repository} onSignedIn={onSignedIn} />);

    fillForm();
    await pressSignIn();
    expect(screen.getByText(title)).toBeTruthy();
    await act(async () => {
      fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    });

    expect(repository.signIn).toHaveBeenCalledTimes(2);
    expect((repository.signIn as jest.Mock).mock.calls[1]).toEqual((repository.signIn as jest.Mock).mock.calls[0]);
    expect(screen.queryByText(title)).toBeNull();
    expect(onSignedIn).toHaveBeenCalledWith(account('patient'));
  });

  it('disables the button while the attempt is in progress', async () => {
    const repository: AuthRepository = { signIn: jest.fn(() => new Promise<SignedInAccount>(() => undefined)) };
    render(<LoginScreen repository={repository} onSignedIn={jest.fn()} />);

    fillForm();
    await pressSignIn();

    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeDisabled();
  });

  it('changes the subtitle with the role and clears an error when the role changes', async () => {
    render(<LoginScreen repository={createRepository(new SignInError('invalidCredentials'))} onSignedIn={jest.fn()} />);

    expect(screen.getByText('Usa el documento registrado en tu EPS.')).toBeTruthy();
    fillForm();
    await pressSignIn();
    fireEvent.press(screen.getByRole('tab', { name: 'Paramédico' }));

    expect(screen.getByText('Usa el documento registrado en tu entidad.')).toBeTruthy();
    expect(screen.queryByText('Documento o contraseña incorrectos')).toBeNull();
  });

  it('keeps every touch target at 44 points or more', () => {
    render(<LoginScreen repository={createRepository()} onSignedIn={jest.fn()} />);

    const targets = [
      ...screen.getAllByRole('tab'),
      screen.getByRole('link', { name: '¿Olvidaste tu contraseña?' }),
      screen.getByRole('button', { name: 'Mostrar contraseña' }),
      screen.getByRole('button', { name: 'Iniciar sesión' }),
    ];
    targets.forEach((target) => {
      const style = StyleSheet.flatten(target.props.style);
      expect(Math.max(style.minHeight ?? 0, style.height ?? 0)).toBeGreaterThanOrEqual(sizing.touchTarget);
    });
  });

  it('toggles the password visibility label', () => {
    render(<LoginScreen repository={createRepository()} onSignedIn={jest.fn()} />);

    fireEvent.press(screen.getByRole('button', { name: 'Mostrar contraseña' }));

    expect(screen.getByRole('button', { name: 'Ocultar contraseña' })).toBeTruthy();
  });
});
