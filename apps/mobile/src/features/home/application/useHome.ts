import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { HomeActionView } from '../presentation/models/HomeViewModels';
import type { HomeRepository } from './ports/HomeRepository';
import type { HomeLoadError, HomeLoadState } from './state/HomeLoadState';

export function useHome(repository: HomeRepository) {
  const [state, setState] = useState<HomeLoadState>({ status: 'loading', metrics: [] });
  const actions = useMemo<HomeActionView[]>(() => repository.getActions(), [repository]);
  const requestId = useRef(0);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setState((current) => ({ status: 'loading', metrics: current.metrics }));

    try {
      const metrics = await repository.getMetrics();
      if (mounted.current && currentRequest === requestId.current) {
        setState({ status: 'success', metrics });
      }
    } catch (cause) {
      if (mounted.current && currentRequest === requestId.current) {
        setState((current) => ({ status: 'error', metrics: current.metrics, error: toHomeLoadError(cause) }));
      }
    }
  }, [repository]);

  useEffect(() => {
    mounted.current = true;
    void load();

    return () => {
      mounted.current = false;
      requestId.current += 1;
    };
  }, [load]);

  return {
    metrics: state.metrics,
    actions,
    loading: state.status === 'loading',
    status: state.status,
    error: state.status === 'error' ? state.error : undefined,
    refresh: load,
  };
}

function toHomeLoadError(cause: unknown): HomeLoadError {
  return { kind: 'home-load-failed', message: 'Unable to load home data', cause };
}
