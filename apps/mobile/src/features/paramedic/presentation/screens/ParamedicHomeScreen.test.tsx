import { render, screen } from '@testing-library/react-native';
import { ParamedicHomeScreen } from './ParamedicHomeScreen';

jest.mock('react-native-safe-area-context', () => jest.requireActual('react-native-safe-area-context/jest/mock').default);

describe('ParamedicHomeScreen', () => {
  it('shows the emergencies title as the screen header', () => {
    render(<ParamedicHomeScreen />);

    expect(screen.getByRole('header', { name: 'Emergencias' })).toBeTruthy();
  });
});
