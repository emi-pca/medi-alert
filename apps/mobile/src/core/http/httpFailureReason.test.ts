import { HttpError, type HttpErrorKind } from './HttpError';
import { httpFailureReason, type HttpFailureReason } from './httpFailureReason';

describe('httpFailureReason', () => {
  it.each<[HttpErrorKind, HttpFailureReason]>([
    ['network', 'network'],
    ['timeout', 'network'],
    ['server', 'server'],
    ['unauthorized', 'expired'],
    ['forbidden', 'unknown'],
    ['validation', 'unknown'],
    ['conflict', 'unknown'],
    ['unknown', 'unknown'],
  ])('translates %s into %s', (kind, reason) => {
    expect(httpFailureReason(new HttpError(kind))).toBe(reason);
  });

  it.each([[new Error('other')], [undefined], [{ kind: 'network' }]])('does not guess a state for %p', (cause) => {
    expect(httpFailureReason(cause)).toBe('unknown');
  });
});
