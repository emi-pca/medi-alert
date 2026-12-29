import type { PropsWithChildren } from 'react';
import type { ConsentRepository } from '../../application/ports/ConsentRepository';
import { useConsent } from '../../application/useConsent';
import { consentNotice } from '../content/consentNotice';
import { ConsentDeclinedScreen } from '../screens/ConsentDeclinedScreen';
import { ConsentScreen } from '../screens/ConsentScreen';

export type ConsentGateProps = PropsWithChildren<{
  repository: ConsentRepository;
  /** Leaves the flow that collects the data. */
  onExit: () => void;
}>;

/**
 * Wraps every screen that collects personal or medical data. The children are
 * not mounted until the server confirms the acceptance, so no field exists to
 * be filled in before it.
 */
export function ConsentGate({ repository, onExit, children }: ConsentGateProps) {
  const { state, accept, decline, review } = useConsent(repository, consentNotice.version);

  if (state.status === 'accepted') return children;
  if (state.status === 'declined') return <ConsentDeclinedScreen onReview={review} onExit={onExit} />;
  return (
    <ConsentScreen
      submitting={state.status === 'submitting'}
      failure={state.status === 'error' ? state.reason : undefined}
      onAccept={() => void accept()}
      onDecline={decline}
      onExit={onExit}
    />
  );
}
