import { HttpError, httpErrorKindFromStatus, isHttpError } from './HttpError';

describe('HttpError', () => {
  it('keeps the kind, status, messages and cause', () => {
    const cause = new Error('origin');
    const error = new HttpError('server', { status: 500, messages: ['Internal server error.'], cause });

    expect(error.name).toBe('HttpError');
    expect(error.kind).toBe('server');
    expect(error.status).toBe(500);
    expect(error.messages).toEqual(['Internal server error.']);
    expect(error.cause).toBe(cause);
    expect(error.message).toBe('HTTP request failed: server (500)');
  });

  it('defaults to no status and no messages', () => {
    const error = new HttpError('network');

    expect(error.status).toBeUndefined();
    expect(error.messages).toEqual([]);
    expect(error.message).toBe('HTTP request failed: network');
  });

  it('recognizes only HttpError instances', () => {
    expect(isHttpError(new HttpError('timeout'))).toBe(true);
    expect(isHttpError(new Error('other'))).toBe(false);
    expect(isHttpError({ kind: 'network' })).toBe(false);
  });

  it.each([
    [301, 'unknown'],
    [599, 'server'],
    [600, 'unknown'],
  ])('maps status %i to %s', (status, kind) => {
    expect(httpErrorKindFromStatus(status)).toBe(kind);
  });
});
