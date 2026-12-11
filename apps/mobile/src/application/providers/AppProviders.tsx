import type { PropsWithChildren } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FontProvider } from '@/design-system/typography/FontProvider';

/** Application-wide providers only; feature state belongs to its owning feature. */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <FontProvider>
      <StatusBar style="dark" />
      {children}
    </FontProvider>
  );
}
