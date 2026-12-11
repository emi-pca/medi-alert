import { useCallback, useEffect, useState } from 'react';
import { HomeAction, HomeMetric } from '../models/HomeModels';
import { getHomeActions, getHomeMetrics } from '../services/homeService';

export function useHome() {
  const [metrics, setMetrics] = useState<HomeMetric[]>([]);
  const [actions] = useState<HomeAction[]>(getHomeActions);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setMetrics(await getHomeMetrics());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    void getHomeMetrics().then((nextMetrics) => {
      if (mounted) {
        setMetrics(nextMetrics);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  return { metrics, actions, loading, refresh };
}
