import type { HomeAction, HomeMetric } from '../models/HomeModels';

export interface HomeRepository {
  getMetrics(): Promise<HomeMetric[]>;
  getActions(): HomeAction[];
}

export type HomeLoadState =
  | { status: 'loading'; metrics: HomeMetric[] }
  | { status: 'success'; metrics: HomeMetric[] }
  | { status: 'error'; metrics: HomeMetric[]; error: Error };
