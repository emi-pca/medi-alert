import type { HomeMetricView } from '../../presentation/models/HomeViewModels';

export type HomeLoadError = {
  readonly kind: 'home-load-failed';
  readonly message: 'Unable to load home data';
  readonly cause: unknown;
};

export type HomeLoadState =
  | { status: 'loading'; metrics: HomeMetricView[] }
  | { status: 'success'; metrics: HomeMetricView[] }
  | { status: 'error'; metrics: HomeMetricView[]; error: HomeLoadError };
