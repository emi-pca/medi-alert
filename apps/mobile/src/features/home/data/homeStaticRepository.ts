import type { HomeRepository } from '../domain/repositories/HomeRepository';

export const homeStaticRepository: HomeRepository = {
  async getMetrics() {
    return [
    { id: 'total', label: 'Total', value: '24', tone: 'primary' },
    { id: 'active', label: 'Activos', value: '18', tone: 'success' },
    { id: 'pending', label: 'Pendientes', value: '06', tone: 'warning' },
    ];
  },
  getActions() {
    return [
      { id: 'create', label: 'Crear nuevo', icon: 'plus' },
      { id: 'records', label: 'Ver registros', icon: 'list' },
      { id: 'reports', label: 'Reportes', icon: 'chart' },
    ];
  },
};
