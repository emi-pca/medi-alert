import type { HomeActionModel, HomeMetricModel } from '../models/HomeModels';

export interface HomeRepository {
  getMetrics(): Promise<HomeMetricModel[]>;
  getActions(): HomeActionModel[];
}
