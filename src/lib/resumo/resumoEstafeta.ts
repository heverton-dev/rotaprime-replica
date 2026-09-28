/**
 * Lógica pura do Resumo do estafeta (Rotas · Ponto · Custos · Recibos):
 * agregados dos KPI e filtros de cada sub-aba. Sem I/O, testável em node.
 */

export const ABAS_RESUMO = [
  { valor: "rotas", label: "Rotas" },
  { valor: "ponto", label: "Ponto" },
  { valor: "custos", label: "Custos" },
  { valor: "recibos", label: "Recibos" },
] as const;

export type AbaResumo = (typeof ABAS_RESUMO)[number]["valor"];

export function abaResumoValida(v: unknown): AbaResumo {
  return ABAS_RESUMO.some((a) => a.valor === v) ? (v as AbaResumo) : "rotas";
}

/* ——— Rotas ——— */

export type ParadaResumo = { route_id: string; estado: string };
export type RotaResumo = { id: string; nome: string; data: string; valor_por_parada: number | string | null; estado?: string | null };

export function agregarRotas<R extends RotaResumo>(rotas: R[], paradas: ParadaResumo[]) {
  const porRota = rotas.map((r) => {
    const dela = paradas.filter((s) => s.route_id === r.id);
    const concluidas = dela.filter((s) => s.estado === "concluida").length;
    const insucessos = dela.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
    return {
      ...r,
      concluidas,
      insucessos,
      total: dela.length,
      valor: concluidas * (Number(r.valor_por_parada) || 0),
    };
  });
  const soma = (f: (x: (typeof porRota)[number]) => number) => porRota.reduce((t, r) => t + f(r), 0);
  return {
    porRota,
    totalParadas: soma((r) => r.total),
    concluidas: soma((r) => r.concluidas),
    insucessos: soma((r) => r.insucessos),
    ganho: soma((r) => r.valor),
  };
}

export const FILTROS_ROTA = [
  { valor: "todas", label: "Todas" },
  { valor: "concluida", label: "Concluídas" },
  { valor: "com_insucesso", label: "Com insucesso" },
] as const;

export function filtrarRotas<T extends { estado?: string | null; insucessos: number }>(lista: T[], filtro: string) {
  if (filtro === "concluida") return lista.filter((r) => r.estado === "concluida");
  if (filtro === "com_insucesso") return lista.filter((r) => r.insucessos > 0);
  return lista;
}

/* ——— Ponto ——— */

export type MarcacaoPonto = { tipo: string; created_at: string };

/** Minutos trabalhados por dia (check-in → check-out, menos pausas fechadas). */
export function agregarPonto(marcacoes: MarcacaoPonto[]) {
  const porDia = new Map<string, MarcacaoPonto[]>();
  for (const m of marcacoes) {
    const d = diaLocal(m.created_at);
    porDia.set(d, [...(porDia.get(d) ?? []), m]);
  }
  let minutos = 0;
  let diasCompletos = 0;
  let pausas = 0;
  for (const dia of porDia.values()) {
    const ord = [...dia].sort((a, b) => a.created_at.localeCompare(b.created_at));
    const ini = ord.find((m) => m.tipo === "checkin");
    const fim = [...ord].reverse().find((m) => m.tipo === "checkout");
    let pausaMin = 0;
    let aberta: string | null = null;
    for (const m of ord) {
      if (m.tipo === "pausa_inicio") {
        aberta = m.created_at;
        pausas++;
      }
      if (m.tipo === "pausa_fim" && aberta) {
        pausaMin += difMin(aberta, m.created_at);
        aberta = null;
      }
    }
    if (ini && fim) {
      diasCompletos++;
      minutos += Math.max(0, difMin(ini.created_at, fim.created_at) - pausaMin);
    }
  }
  return { dias: porDia.size, diasCompletos, minutos, pausas, registos: marcacoes.length };
}

export function formatarHoras(min: number) {
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}`;
}

function difMin(a: string, b: string) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000);
}

function diaLocal(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* ——— Custos ——— */

export type CustoResumo = { valor: number; estado: string; reembolsavel: boolean };

export function agregarCustos(lista: CustoResumo[]) {
  const soma = (xs: CustoResumo[]) => xs.reduce((t, c) => t + c.valor, 0);
  const porReembolsar = lista.filter((c) => c.reembolsavel && (c.estado === "pendente" || c.estado === "aprovado"));
  const reembolsado = lista.filter((c) => c.reembolsavel && c.estado === "pago");
  const porConta = lista.filter((c) => !c.reembolsavel);
  return {
    total: soma(lista),
    n: lista.length,
    porReembolsar: soma(porReembolsar),
    nPorReembolsar: porReembolsar.length,
    reembolsado: soma(reembolsado),
    nReembolsado: reembolsado.length,
    porConta: soma(porConta),
    nPorConta: porConta.length,
  };
}

/**
 * Um custo só pode ter data anterior a hoje se a empresa autorizou o estafeta
 * (`pode_custo_retroativo`). Datas futuras nunca são aceites.
 */
export function validarDataCusto(data: string, hoje: string, podeRetroativo: boolean): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return "Indique a data.";
  if (data > hoje) return "A data não pode ser futura.";
  if (data < hoje && !podeRetroativo)
    return "Só pode registar custos de hoje. Custos de dias anteriores precisam de autorização da empresa.";
  return null;
}

/* ——— Recibos ——— */

export type ReciboResumo = {
  periodo_inicio: string;
  periodo_fim: string;
  valor_total: number | string;
  data_pagamento: string | null;
};

export const FILTROS_RECIBO = [
  { valor: "todos", label: "Todos" },
  { valor: "pago", label: "Pagos" },
  { valor: "processamento", label: "Em processamento" },
] as const;

/** Mês de referência de um recibo (AAAA-MM do fim do ciclo). */
export function mesRecibo(r: ReciboResumo) {
  return r.periodo_fim.slice(0, 7);
}

export function mesesDisponiveis(lista: ReciboResumo[]) {
  return [...new Set(lista.map(mesRecibo))].sort().reverse();
}

export function filtrarRecibos<T extends ReciboResumo>(lista: T[], mes: string, estado: string) {
  return lista.filter(
    (r) =>
      (mes === "todos" || mesRecibo(r) === mes) &&
      (estado === "todos" ||
        (estado === "pago" ? !!r.data_pagamento : !r.data_pagamento)),
  );
}

export function agregarRecibos(lista: ReciboResumo[]) {
  const total = lista.reduce((t, r) => t + (Number(r.valor_total) || 0), 0);
  const pago = lista.filter((r) => r.data_pagamento).reduce((t, r) => t + (Number(r.valor_total) || 0), 0);
  return { total, pago, pendente: total - pago, n: lista.length, nPagos: lista.filter((r) => r.data_pagamento).length };
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export function rotuloMes(aaaaMm: string) {
  const [a, m] = aaaaMm.split("-");
  const nome = MESES[Number(m) - 1];
  return nome ? `${nome.charAt(0).toUpperCase()}${nome.slice(1)} ${a}` : aaaaMm;
}
