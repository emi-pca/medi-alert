import { act, renderHook } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { useEmergencyCall } from './useEmergencyCall';

afterEach(() => jest.restoreAllMocks());

describe('useEmergencyCall', () => {
  it('opens the phone app with the 123 line', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const { result } = renderHook(() => useEmergencyCall());

    await act(() => result.current.call());

    expect(openURL).toHaveBeenCalledWith('tel:123');
    expect(result.current.failed).toBe(false);
  });

  it('reports a device that cannot call and clears it on the next attempt', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(new Error('unsupported')).mockResolvedValueOnce(true);
    const { result } = renderHook(() => useEmergencyCall());

    await act(() => result.current.call());
    expect(result.current.failed).toBe(true);

    await act(() => result.current.call());
    expect(result.current.failed).toBe(false);
  });

  it('ignores a failure that arrives after unmount', async () => {
    let reject: (cause: Error) => void = () => undefined;
    jest.spyOn(Linking, 'openURL').mockReturnValue(new Promise((_resolve, fail) => { reject = fail; }));
    const { result, unmount } = renderHook(() => useEmergencyCall());
    let pending: Promise<void> = Promise.resolve();
    act(() => { pending = result.current.call(); });

    unmount();
    reject(new Error('unsupported'));

    await expect(pending).resolves.toBeUndefined();
    expect(result.current.failed).toBe(false);
  });
});
