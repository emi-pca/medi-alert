import { render, screen } from '@testing-library/react-native';
import { PatientHomeScreen } from './PatientHomeScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

describe('PatientHomeScreen', () => {
  it('greets the patient by first name as the screen header', () => {
    render(<PatientHomeScreen firstName="Persona" />);

    expect(screen.getByRole('header', { name: 'Hola, Persona' })).toBeTruthy();
  });
});
