import { useCallback, useEffect, useRef, useState } from 'react';
import type { EmergencyRequest } from './models/EmergencyModels';
import { EmergencyRequestError, type EmergencyRequestFailureReason } from './models/EmergencyRequestError';
import type { EmergencyRepository } from './ports/EmergencyRepository';
import type { EmergencyRequestState } from './state/EmergencyRequestState';

const IDLE: EmergencyRequestState = { status: 'idle' };

type Submission = { request: EmergencyRequest; requestId: string; inProgress: boolean; failure?: EmergencyRequestFailureReason };

/**
 * Sends one request for help. A failed attempt may still have reached the
 * server, so every retry repeats the same data with the same identifier, and
 * only one attempt runs at a time. Replacing the repository starts over;
 * answers that arrive after that, or after unmount, are ignored.
 */
export function useEmergencyRequest(repository: EmergencyRepository, createRequestId: () => string) {
  const [current, setCurrent] = useState<{ repository: EmergencyRepository; state: EmergencyRequestState }>({ repository, state: IDLE });
  const submission = useRef<Submission | undefined>(undefined);

  useEffect(() => () => {
    submission.current = undefined;
  }, [repository]);

  const attempt = useCallback(async (own: Submission) => {
    own.inProgress = true;
    setCurrent({
      repository,
      state: own.failure ? { status: 'failed', reason: own.failure, retrying: true } : { status: 'sending', request: own.request },
    });

    let next: EmergencyRequestState;
    try {
      next = { status: 'sent', emergency: await repository.createEmergency(own.request, own.requestId) };
      own.failure = undefined;
    } catch (cause) {
      own.failure = cause instanceof EmergencyRequestError ? cause.reason : 'unknown';
      next = { status: 'failed', reason: own.failure, retrying: false };
    }

    own.inProgress = false;
    if (submission.current === own) setCurrent({ repository, state: next });
  }, [repository]);

  const send = useCallback(async (request: EmergencyRequest) => {
    if (submission.current) return;
    submission.current = { request, requestId: createRequestId(), inProgress: false };
    await attempt(submission.current);
  }, [attempt, createRequestId]);

  const retry = useCallback(async () => {
    const own = submission.current;
    if (own?.failure && !own.inProgress) await attempt(own);
  }, [attempt]);

  return { state: current.repository === repository ? current.state : IDLE, send, retry };
}
