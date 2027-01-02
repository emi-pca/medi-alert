import { act, renderHook } from '@testing-library/react-native';
import type { EmergencyRepository } from './ports/EmergencyRepository';
import { useCancelEmergency } from './useCancelEmergency';

function setup(cancelEmergency: EmergencyRepository['cancelEmergency']) {
  const repository = { cancelEmergency: jest.fn(cancelEmergency), createEmergency: jest.fn(), getActiveEmergency: jest.fn() };
  return { ...renderHook(({ source }: { source: EmergencyRepository }) => useCancelEmergency(source), { initialProps: { source: repository } }), repository };
}

describe('useCancelEmergency', () => {
  it('is cancelled only once the server confirms it, with a single attempt at a time', async () => {
    let confirm!: () => void;
    const { result, repository } = setup(() => new Promise<void>((resolve) => { confirm = resolve; }));
    expect(result.current.state).toBe('idle');

    act(() => { void result.current.cancel('emergency-1'); void result.current.cancel('emergency-1'); });
    act(() => result.current.reset());
    expect(result.current.state).toBe('cancelling');
    await act(async () => confirm());

    expect(result.current.state).toBe('cancelled');
    expect(repository.cancelEmergency.mock.calls).toEqual([['emergency-1']]);
  });

  it('can be tried again, or asked again, after a failure', async () => {
    const { result } = setup(jest.fn(async () => undefined).mockRejectedValueOnce(new Error('offline')).mockRejectedValueOnce(new Error('offline')));

    await act(() => result.current.cancel('emergency-1'));
    expect(result.current.state).toBe('failed');
    act(() => result.current.reset());
    expect(result.current.state).toBe('idle');
    await act(() => result.current.cancel('emergency-1'));
    await act(() => result.current.cancel('emergency-1'));

    expect(result.current.state).toBe('cancelled');
  });

  it('ignores answers after replacing the repository or unmounting', async () => {
    let confirm!: () => void;
    const { result, rerender, unmount } = setup(() => new Promise<void>((resolve) => { confirm = resolve; }));
    act(() => { void result.current.cancel('emergency-1'); });

    rerender({ source: { cancelEmergency: () => new Promise((resolve) => { confirm = resolve; }), createEmergency: jest.fn(), getActiveEmergency: jest.fn() } });
    await act(async () => confirm());
    expect(result.current.state).toBe('idle');

    act(() => { void result.current.cancel('emergency-1'); });
    unmount();
    await act(async () => confirm());
    expect(result.current.state).toBe('cancelling');
  });
});
