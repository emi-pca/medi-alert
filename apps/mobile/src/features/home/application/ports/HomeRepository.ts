import type { HomeActionView, HomeMetricView } from '../../presentation/models/HomeViewModels';

export interface HomeRepository {
  getMetrics(): Promise<HomeMetricView[]>;
  getActions(): HomeActionView[];
}
