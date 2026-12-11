import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { HomeActionModel } from './models/HomeModels';
import type { HomeRepository } from './ports/HomeRepository';
import type { HomeLoadError, HomeLoadState } from './state/HomeLoadState';

export function useHome(repository: HomeRepository) {
  const [state, setState] = useState<HomeLoadState>({ status: 'loading', metrics: [] });
  const actions = useMemo<HomeActionModel[]>(() => repository.getActions(), [repository]);
  const requestId = useRef(0);
  const mounted = useRef(true);
  const activeRepository = useRef(repository);
  const repositoryChanged = activeRepository.current !== repository;

  if (repositoryChanged) {
    activeRepository.current = repository;
    requestId.current += 1;
  }

  const load = useCallback(async (preserveMetrics = true) => {
    if (activeRepository.current !== repository) return;
    const currentRequest = ++requestId.current;
    setState((current) => ({ status: 'loading', metrics: preserveMetrics ? current.metrics : [] }));

    try {
      const metrics = await repository.getMetrics();
      if (mounted.current && currentRequest === requestId.current) {
        setState({ status: 'success', metrics });
      }
    } catch (cause) {
      if (mounted.current && currentRequest === requestId.current) {
        setState((current) => ({ status: 'error', metrics: preserveMetrics ? current.metrics : [], error: toHomeLoadError(cause) }));
      }
    }
  }, [repository]);
  const refresh = useCallback(() => load(true), [load]);

  useEffect(() => {
    mounted.current = true;
    void load(false);

    return () => {
      mounted.current = false;
      requestId.current += 1;
    };
  }, [load]);

  return {
    metrics: repositoryChanged ? [] : state.metrics,
    actions,
    status: repositoryChanged ? 'loading' : state.status,
    loading: repositoryChanged || state.status === 'loading',
    error: repositoryChanged || state.status !== 'error' ? undefined : state.error,
    refresh,
  };
}

function toHomeLoadError(cause: unknown): HomeLoadError {
  return { kind: 'home-load-failed', message: 'Unable to load home data', cause };
}
