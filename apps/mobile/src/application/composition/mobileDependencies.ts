import { homeStaticRepository } from '@/features/home/data/homeStaticRepository';
import type { HomeRepository } from '@/features/home/application/ports/HomeRepository';

/** Composition boundary: replace this adapter when the remote data source is introduced. */
export const mobileDependencies: { homeRepository: HomeRepository } = {
  homeRepository: homeStaticRepository,
};
