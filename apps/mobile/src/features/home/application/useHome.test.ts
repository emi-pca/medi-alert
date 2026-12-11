import { renderHook, waitFor } from '@testing-library/react-native';
import { useHome } from './useHome';
import type { HomeRepository } from '../domain/repositories/HomeRepository';

describe('useHome', () => {
  it('composes an injected repository and exposes success state', async () => {
    const repository: HomeRepository = {
      getActions: () => [{ id: 'test', label: 'Test', icon: 'chart' }],
      getMetrics: async () => [{ id: 'metric', label: 'Metric', value: '1', tone: 'primary' }],
    };

    const { result } = renderHook(() => useHome(repository));

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.metrics).toEqual([{ id: 'metric', label: 'Metric', value: '1', tone: 'primary' }]);
    expect(result.current.actions[0].id).toBe('test');
  });

  it('exposes a typed error state without throwing an unknown cause', async () => {
    const repository: HomeRepository = {
      getActions: () => [],
      getMetrics: async () => { throw 'unavailable'; },
    };

    const { result } = renderHook(() => useHome(repository));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toEqual(new Error('Unable to load home data'));
  });
});
