import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import * as SplashScreen from 'expo-splash-screen';
import { createContext, useContext, useEffect, type PropsWithChildren } from 'react';
import { Platform } from 'react-native';
import { useFonts } from '@expo-google-fonts/inter';

export type FontStatus = 'loading' | 'loaded' | 'fallback';
type FontContextValue = { status: FontStatus };

const FontContext = createContext<FontContextValue>({ status: 'fallback' });

export function FontProvider({ children }: PropsWithChildren) {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const status: FontStatus = loaded ? 'loaded' : error ? 'fallback' : 'loading';

  useEffect(() => {
    if (status !== 'loading') {
      void Promise.resolve(SplashScreen.hideAsync()).catch(() => undefined);
    }
  }, [status]);

  return <FontContext.Provider value={{ status }}>{children}</FontContext.Provider>;
}

export function useFontFamily(weight: '400' | '500' | '600' | '700'): string {
  const { status } = useContext(FontContext);
  if (status !== 'loaded') {
    return Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui' }) ?? 'sans-serif';
  }

  return {
    '400': 'Inter_400Regular',
    '500': 'Inter_500Medium',
    '600': 'Inter_600SemiBold',
    '700': 'Inter_700Bold',
  }[weight];
}
