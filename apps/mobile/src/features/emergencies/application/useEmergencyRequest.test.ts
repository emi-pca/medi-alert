import { act, renderHook } from '@testing-library/react-native';
import type { CreatedEmergency, EmergencyRequest } from './models/EmergencyModels';
import { EmergencyRequestError } from './models/EmergencyRequestError';
import type { EmergencyRepository } from './ports/EmergencyRepository';
import { useEmergencyRequest } from './useEmergencyRequest';

const request: EmergencyRequest = { type: 'accident', recipient: 'self', location: { latitude: 1, longitude: 2, accuracyMeters: 8 } };
const emergency: CreatedEmergency = { id: 'emergency-1' };

const others = { getActiveEmergency: async () => undefined, cancelEmergency: async () => undefined };

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (cause: unknown) => void;
  const promise = new Promise<T>((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

function setup(createEmergency: EmergencyRepository['createEmergency']) {
  const repository = { ...others, createEmergency: jest.fn(createEmergency) };
  let ids = 0;
  const createRequestId = jest.fn(() => `request-${++ids}`);
  const view = renderHook(({ source }: { source: EmergencyRepository }) => useEmergencyRequest(source, createRequestId), { initialProps: { source: repository } });
  return { ...view, repository, createRequestId };
}

describe('useEmergencyRequest', () => {
  it('sends the request and reports the emergency only once the server confirms it', async () => {
    const pending = deferred<CreatedEmergency>();
    const { result, repository } = setup(() => pending.promise);
    expect(result.current.state).toEqual({ status: 'idle' });

    act(() => { void result.current.send(request); });
    expect(result.current.state).toEqual({ status: 'sending', request });
    expect(repository.createEmergency).toHaveBeenCalledWith(request, 'request-1');

    await act(async () => pending.resolve(emergency));
    expect(result.current.state).toEqual({ status: 'sent', emergency });
  });

  it('sends once when the button is pressed twice, and nothing more once sent', async () => {
    const { result, repository, createRequestId } = setup(async () => emergency);

    await act(async () => { void result.current.send(request); void result.current.send(request); });
    await act(async () => { await result.current.send(request); await result.current.retry(); });

    expect(repository.createEmergency).toHaveBeenCalledTimes(1);
    expect(createRequestId).toHaveBeenCalledTimes(1);
  });

  it.each([
    [new EmergencyRequestError('network'), 'network'],
    [new EmergencyRequestError('server'), 'server'],
    [new Error('unexpected'), 'unknown'],
  ])('retries after %p with the same data and identifier', async (cause, reason) => {
    const { result, repository, createRequestId } = setup(jest.fn(async () => emergency).mockRejectedValueOnce(cause));

    await act(() => result.current.send(request));
    expect(result.current.state).toEqual({ status: 'failed', reason, retrying: false });
    await act(() => result.current.retry());

    expect(result.current.state).toEqual({ status: 'sent', emergency });
    expect(repository.createEmergency.mock.calls).toEqual([[request, 'request-1'], [request, 'request-1']]);
    expect(createRequestId).toHaveBeenCalledTimes(1);
  });

  it('keeps the identifier when the person sends again after a failure', async () => {
    const { result, repository } = setup(async () => { throw new EmergencyRequestError('network'); });
    await act(() => result.current.send(request));

    await act(() => result.current.send(request));

    expect(repository.createEmergency).toHaveBeenCalledTimes(1);
  });

  it('runs one retry at a time, keeps the failure meanwhile and shows the latest one', async () => {
    const second = deferred<CreatedEmergency>();
    const { result, repository } = setup(jest.fn(() => second.promise).mockRejectedValueOnce(new EmergencyRequestError('network')));
    await act(() => result.current.send(request));

    act(() => { void result.current.retry(); void result.current.retry(); });
    expect(result.current.state).toEqual({ status: 'failed', reason: 'network', retrying: true });
    await act(async () => second.reject(new EmergencyRequestError('server')));

    expect(result.current.state).toEqual({ status: 'failed', reason: 'server', retrying: false });
    expect(repository.createEmergency).toHaveBeenCalledTimes(2);
  });

  it('does nothing when there is nothing to retry', async () => {
    const { result, repository } = setup(async () => emergency);

    await act(() => result.current.retry());

    expect(result.current.state).toEqual({ status: 'idle' });
    expect(repository.createEmergency).not.toHaveBeenCalled();
  });

  it('starts over with another repository and ignores the late answer', async () => {
    const pending = deferred<CreatedEmergency>();
    const { result, rerender } = setup(() => pending.promise);
    act(() => { void result.current.send(request); });

    rerender({ source: { ...others, createEmergency: async () => emergency } });
    await act(async () => pending.resolve({ id: 'late' }));
    expect(result.current.state).toEqual({ status: 'idle' });

    await act(() => result.current.send(request));
    expect(result.current.state).toEqual({ status: 'sent', emergency });
  });

  it('ignores an answer that arrives after unmount', async () => {
    const pending = deferred<CreatedEmergency>();
    const { result, unmount } = setup(() => pending.promise);
    act(() => { void result.current.send(request); });

    unmount();
    await act(async () => pending.resolve(emergency));

    expect(result.current.state.status).toBe('sending');
  });
});
