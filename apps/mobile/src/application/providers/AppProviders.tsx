import type { PropsWithChildren } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FontProvider } from '@/design-system';
import { mobileDependencies } from '../composition/mobileDependencies';
import { SessionProvider } from './SessionProvider';

/** Application-wide providers only; feature state belongs to its owning feature. */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <FontProvider>
      <StatusBar style="dark" />
      <SessionProvider manager={mobileDependencies.sessionManager}>{children}</SessionProvider>
    </FontProvider>
  );
}
