import { Badge } from "./Badge";
type Status =
  | "buscando"
  | "asignada"
  | "en_camino"
  | "cerca"
  | "llego"
  | "en_atencion"
  | "finalizada"
  | "cancelada";
const labels: Record<Status, string> = {
  buscando: "Buscando paramédico",
  asignada: "Paramédico asignado",
  en_camino: "En camino",
  cerca: "Está cerca",
  llego: "Llegó",
  en_atencion: "En atención",
  finalizada: "Finalizada",
  cancelada: "Cancelada",
};
export function StatusBadge({
  status,
}: {
  status: Status;
  role?: "patient" | "paramedic";
}) {
  const tone = ["buscando", "asignada", "en_camino"].includes(status)
    ? "brand"
    : status === "cerca"
      ? "warn"
      : ["llego", "en_atencion"].includes(status)
        ? "ok"
        : status === "cancelada"
          ? "sos"
          : "ink";
  return <Badge label={labels[status]} tone={tone} />;
}
