import { HomeAction, HomeMetric } from '../models/HomeModels';

export async function getHomeMetrics(): Promise<HomeMetric[]> {
  return [
    { id: 'total', label: 'Total', value: '24', tone: 'primary' },
    { id: 'active', label: 'Activos', value: '18', tone: 'success' },
    { id: 'pending', label: 'Pendientes', value: '06', tone: 'warning' },
  ];
}

export function getHomeActions(): HomeAction[] {
  return [
    { id: 'create', label: 'Crear nuevo', icon: 'plus' },
    { id: 'records', label: 'Ver registros', icon: 'list' },
    { id: 'reports', label: 'Reportes', icon: 'chart' },
  ];
}
