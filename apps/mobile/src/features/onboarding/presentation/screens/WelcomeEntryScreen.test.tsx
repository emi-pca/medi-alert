import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { WelcomePreferenceRepository } from '../../application/ports/WelcomePreferenceRepository';
import { WelcomeEntryScreen } from './WelcomeEntryScreen';

jest.mock('expo-router', () => {
  const { Text: MockText } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    router: { push: jest.fn() },
    Redirect: ({ href }: { href: string }) => <MockText>{`redirect:${href}`}</MockText>,
  };
});

function createRepository(seen: boolean): WelcomePreferenceRepository {
  return {
    hasSeenWelcome: jest.fn().mockResolvedValue(seen),
    markWelcomeSeen: jest.fn().mockResolvedValue(undefined),
  };
}

describe('WelcomeEntryScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('keeps a neutral view while the preference is read', () => {
    const repository: WelcomePreferenceRepository = {
      hasSeenWelcome: () => new Promise<boolean>(() => undefined),
      markWelcomeSeen: jest.fn(),
    };
    render(<WelcomeEntryScreen repository={repository} />);

    expect(screen.getByTestId('welcome-entry-checking')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows the welcome on first use', async () => {
    render(<WelcomeEntryScreen repository={createRepository(false)} />);

    expect(await screen.findByRole('button', { name: 'Iniciar sesión' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Crear cuenta con mi EPS' })).toBeTruthy();
  });

  it('goes straight to sign-in once the welcome was seen', async () => {
    render(<WelcomeEntryScreen repository={createRepository(true)} />);

    expect(await screen.findByText('redirect:/login')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Iniciar sesión' })).toBeNull();
  });

  it.each([
    ['Iniciar sesión', '/login'],
    ['Crear cuenta con mi EPS', '/signup'],
  ])('remembers the welcome before %s navigates to %s', async (label, destination) => {
    const repository = createRepository(false);
    render(<WelcomeEntryScreen repository={repository} />);

    fireEvent.press(await screen.findByRole('button', { name: label }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith(destination));
    expect(repository.markWelcomeSeen).toHaveBeenCalledTimes(1);
    expect((repository.markWelcomeSeen as jest.Mock).mock.invocationCallOrder[0])
      .toBeLessThan((router.push as jest.Mock).mock.invocationCallOrder[0]);
  });
});
