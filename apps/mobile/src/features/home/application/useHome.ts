import { useCallback, useEffect, useState } from 'react';
import type { HomeAction } from '../domain/models/HomeModels';
import type { HomeLoadState, HomeRepository } from '../domain/repositories/HomeRepository';
import { homeStaticRepository } from '../data/homeStaticRepository';

export function useHome(repository: HomeRepository = homeStaticRepository) {
  const [state, setState] = useState<HomeLoadState>({ status: 'loading', metrics: [] });
  const [actions] = useState<HomeAction[]>(repository.getActions);

  const refresh = useCallback(async () => {
    setState((current) => ({ status: 'loading', metrics: current.metrics }));
    try {
      setState({ status: 'success', metrics: await repository.getMetrics() });
    } catch (cause) {
      setState((current) => ({ status: 'error', metrics: current.metrics, error: toError(cause) }));
    }
  }, [repository]);

  useEffect(() => {
    let mounted = true;

    void repository.getMetrics().then((metrics) => {
      if (mounted) setState({ status: 'success', metrics });
    }).catch((cause) => {
      if (mounted) setState((current) => ({ status: 'error', metrics: current.metrics, error: toError(cause) }));
    });

    return () => {
      mounted = false;
    };
  }, [repository]);

  return {
    metrics: state.metrics,
    actions,
    loading: state.status === 'loading',
    status: state.status,
    error: state.status === 'error' ? state.error : undefined,
    refresh,
  };
}

function toError(cause: unknown): Error {
  return cause instanceof Error ? cause : new Error('Unable to load home data');
}
