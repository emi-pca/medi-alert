import { act, renderHook } from '@testing-library/react-native';
import { ConsentError } from './models/ConsentError';
import type { ConsentRecord } from './models/ConsentModels';
import type { ConsentRepository } from './ports/ConsentRepository';
import { useConsent } from './useConsent';

const consent: ConsentRecord = { id: 'consent-1', version: 'v1', acceptedAt: '2026-12-29T20:00:00.000Z' };

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

const repositoryWith = (accept: ConsentRepository['accept']) => ({ accept: jest.fn(accept) });

describe('useConsent', () => {
  it('starts without an acceptance and sends nothing', () => {
    const repository = repositoryWith(async () => consent);
    const { result } = renderHook(() => useConsent(repository, 'v1'));

    expect(result.current.state).toEqual({ status: 'required' });
    expect(repository.accept).not.toHaveBeenCalled();
  });

  it('is accepted only once the server confirms it', async () => {
    const pending = deferred<ConsentRecord>();
    const repository = repositoryWith(() => pending.promise);
    const { result } = renderHook(() => useConsent(repository, 'v1'));

    act(() => { void result.current.accept(); });
    expect(result.current.state).toEqual({ status: 'submitting' });
    expect(repository.accept).toHaveBeenCalledWith('v1');

    await act(async () => pending.resolve(consent));
    expect(result.current.state).toEqual({ status: 'accepted', consent });
  });

  it('registers a single acceptance when the button is pressed twice', async () => {
    const pending = deferred<ConsentRecord>();
    const repository = repositoryWith(() => pending.promise);
    const { result } = renderHook(() => useConsent(repository, 'v1'));

    act(() => { void result.current.accept(); void result.current.accept(); });
    await act(async () => pending.resolve(consent));

    expect(repository.accept).toHaveBeenCalledTimes(1);
  });

  it.each([
    [new ConsentError('network'), 'network'],
    [new ConsentError('server'), 'server'],
    [new Error('unexpected'), 'unknown'],
  ])('stays unaccepted after %p and can be tried again', async (cause, reason) => {
    const accept = jest.fn(async () => consent).mockRejectedValueOnce(cause);
    const repository = { accept };
    const { result } = renderHook(() => useConsent(repository, 'v1'));

    await act(() => result.current.accept());
    expect(result.current.state).toEqual({ status: 'error', reason });

    await act(() => result.current.accept());
    expect(result.current.state).toEqual({ status: 'accepted', consent });
  });

  it('declines without sending anything and lets the person read it again', () => {
    const repository = repositoryWith(async () => consent);
    const { result } = renderHook(() => useConsent(repository, 'v1'));

    act(() => result.current.decline());
    expect(result.current.state).toEqual({ status: 'declined' });

    act(() => result.current.review());
    expect(result.current.state).toEqual({ status: 'required' });
    expect(repository.accept).not.toHaveBeenCalled();
  });

  it('cannot be declined or reopened while the acceptance is being registered', async () => {
    const pending = deferred<ConsentRecord>();
    const repository = repositoryWith(() => pending.promise);
    const { result } = renderHook(() => useConsent(repository, 'v1'));

    act(() => { void result.current.accept(); });
    act(() => { result.current.decline(); result.current.review(); });
    expect(result.current.state).toEqual({ status: 'submitting' });

    await act(async () => pending.resolve(consent));
    expect(result.current.state.status).toBe('accepted');
  });

  it('asks again when the version of the text or the repository changes', async () => {
    const repository = repositoryWith(async () => consent);
    const { result, rerender } = renderHook(({ version, source }: { version: string; source: ConsentRepository }) => useConsent(source, version), { initialProps: { version: 'v1', source: repository } });
    await act(() => result.current.accept());

    rerender({ version: 'v2', source: repository });
    expect(result.current.state).toEqual({ status: 'required' });
    await act(() => result.current.accept());
    expect(repository.accept).toHaveBeenLastCalledWith('v2');

    rerender({ version: 'v2', source: repositoryWith(async () => consent) });
    expect(result.current.state).toEqual({ status: 'required' });
  });

  it('ignores an acceptance of a previous version', async () => {
    const pending = deferred<ConsentRecord>();
    const repository = repositoryWith(() => pending.promise);
    const { result, rerender } = renderHook(({ version }: { version: string }) => useConsent(repository, version), { initialProps: { version: 'v1' } });
    act(() => { void result.current.accept(); });

    rerender({ version: 'v2' });
    await act(async () => pending.resolve(consent));

    expect(result.current.state).toEqual({ status: 'required' });
  });

  it('ignores an answer that arrives after unmount', async () => {
    const pending = deferred<ConsentRecord>();
    const repository = repositoryWith(() => pending.promise);
    const { result, unmount } = renderHook(() => useConsent(repository, 'v1'));
    act(() => { void result.current.accept(); });

    unmount();
    await act(async () => pending.reject(new ConsentError('network')));

    expect(result.current.state).toEqual({ status: 'submitting' });
  });
});
