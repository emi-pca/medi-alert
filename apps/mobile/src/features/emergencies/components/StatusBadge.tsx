import { Badge, type BadgeTone } from '@/design-system';

export type EmergencyStatus = 'buscando' | 'asignada' | 'en_camino' | 'cerca' | 'llego' | 'en_atencion' | 'finalizada' | 'cancelada';

const labels: Record<EmergencyStatus, string> = {
  buscando: 'Buscando paramédico', asignada: 'Paramédico asignado', en_camino: 'En camino', cerca: 'Está cerca',
  llego: 'Llegó', en_atencion: 'En atención', finalizada: 'Finalizada', cancelada: 'Cancelada',
};

/** Temporary feature-owned adapter until the emergencies module has its own status presentation. */
export function StatusBadge({ status }: { status: EmergencyStatus }) {
  const tone: BadgeTone = ['buscando', 'asignada', 'en_camino'].includes(status)
    ? 'brand'
    : status === 'cerca' ? 'warn'
      : ['llego', 'en_atencion'].includes(status) ? 'ok'
        : status === 'cancelada' ? 'sos' : 'ink';

  return <Badge label={labels[status]} tone={tone} />;
}
