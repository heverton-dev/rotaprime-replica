/**
 * Filtros de estado na vista do estafeta: «Por aprovar» e «Aprovado» são o mesmo
 * para quem espera o reembolso, por isso juntam-se em «Em aberto».
 */
export const FILTROS_CUSTO_ESTAFETA = [
  { valor: "todos", label: "Todos", estados: null },
  { valor: "aberto", label: "Em aberto", estados: ["pendente", "aprovado"] },
  { valor: "pago", label: "Pagos", estados: ["pago"] },
  { valor: "rejeitado", label: "Rejeitados", estados: ["rejeitado"] },
] as const;

export type FiltroCustoEstafeta = (typeof FILTROS_CUSTO_ESTAFETA)[number]["valor"];

function estadosDo(filtro: string): readonly string[] | null {
  return FILTROS_CUSTO_ESTAFETA.find((f) => f.valor === filtro)?.estados ?? null;
}

export function filtrarCustosPorEstado<T extends { estado: string }>(lista: T[], filtro: string): T[] {
  const estados = estadosDo(filtro);
  return estados ? lista.filter((c) => estados.includes(c.estado)) : lista;
}

export function contarCustosPorFiltro(lista: { estado: string }[]): Record<FiltroCustoEstafeta, number> {
  return Object.fromEntries(
    FILTROS_CUSTO_ESTAFETA.map((f) => [f.valor, filtrarCustosPorEstado(lista, f.valor).length]),
  ) as Record<FiltroCustoEstafeta, number>;
}
