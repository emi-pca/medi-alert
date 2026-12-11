import type { HomeMetricModel } from '../models/HomeModels';

export type HomeLoadError = {
  readonly kind: 'home-load-failed';
  readonly message: 'Unable to load home data';
  readonly cause: unknown;
};

export type HomeLoadState =
  | { status: 'loading'; metrics: HomeMetricModel[] }
  | { status: 'success'; metrics: HomeMetricModel[] }
  | { status: 'error'; metrics: HomeMetricModel[]; error: HomeLoadError };
