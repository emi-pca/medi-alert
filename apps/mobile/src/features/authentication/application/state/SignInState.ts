import type { AuthenticatedSession } from '../models/AuthModels';
import type { SignInFailureReason } from '../models/SignInError';

export type SignInState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; session: AuthenticatedSession }
  | { status: 'error'; reason: SignInFailureReason };
