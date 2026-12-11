import { homeStaticRepository } from './homeStaticRepository';

describe('homeStaticRepository', () => {
  it('returns the dashboard metrics used by the home screen', async () => {
    await expect(homeStaticRepository.getMetrics()).resolves.toEqual([
      { id: 'total', label: 'Total', value: '24', tone: 'primary' },
      { id: 'active', label: 'Activos', value: '18', tone: 'success' },
      { id: 'pending', label: 'Pendientes', value: '06', tone: 'warning' },
    ]);
  });

  it('returns actions with stable ids and icons', () => {
    expect(homeStaticRepository.getActions()).toEqual([
      { id: 'create', label: 'Crear nuevo', icon: 'plus' },
      { id: 'records', label: 'Ver registros', icon: 'list' },
      { id: 'reports', label: 'Reportes', icon: 'chart' },
    ]);
  });
});
