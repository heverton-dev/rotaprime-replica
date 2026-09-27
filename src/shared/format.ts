/** Formatadores pt-PT partilhados. Reexporta os existentes de domain. */
export { euro, hora, dataCurta } from "@/lib/domain";

export function dataHora(iso?: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-PT");
}

export function horaSegundos(iso?: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function quilometros(km: number) {
  return `${km.toLocaleString("pt-PT")} km`;
}

export function coordenadas(lat?: number | null, lng?: number | null) {
  if (lat == null || lng == null) return "—";
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}
