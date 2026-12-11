import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import { FontProvider, useFontFamily } from './FontProvider';

jest.mock('@expo-google-fonts/inter', () => ({
  useFonts: jest.fn(() => [true, null]),
}));
jest.mock('@expo-google-fonts/inter/400Regular', () => ({ Inter_400Regular: 'regular' }));
jest.mock('@expo-google-fonts/inter/500Medium', () => ({ Inter_500Medium: 'medium' }));
jest.mock('@expo-google-fonts/inter/600SemiBold', () => ({ Inter_600SemiBold: 'semibold' }));
jest.mock('@expo-google-fonts/inter/700Bold', () => ({ Inter_700Bold: 'bold' }));
jest.mock('expo-splash-screen', () => ({ hideAsync: jest.fn() }));

function FontProbe({ weight }: { weight: '400' | '500' | '600' | '700' }) {
  return <Text testID="font">{useFontFamily(weight)}</Text>;
}

describe('FontProvider', () => {
  it('exposes the loaded Inter family', () => {
    const { getByTestId } = render(<FontProvider><FontProbe weight="600" /></FontProvider>);
    expect(getByTestId('font').props.children).toBe('Inter_600SemiBold');
  });

  it('uses a platform fallback when font loading fails', () => {
    const { useFonts } = jest.requireMock('@expo-google-fonts/inter') as { useFonts: jest.Mock };
    useFonts.mockReturnValueOnce([false, new Error('font failure')]);

    const { getByTestId } = render(<FontProvider><FontProbe weight="400" /></FontProvider>);
    expect(['System', 'sans-serif', 'system-ui']).toContain(getByTestId('font').props.children);
  });

  it('uses the fallback while fonts are still loading', () => {
    const { useFonts } = jest.requireMock('@expo-google-fonts/inter') as { useFonts: jest.Mock };
    useFonts.mockReturnValueOnce([false, null]);

    const { getByTestId } = render(<FontProvider><FontProbe weight="400" /></FontProvider>);
    expect(['System', 'sans-serif', 'system-ui']).toContain(getByTestId('font').props.children);
  });
});
