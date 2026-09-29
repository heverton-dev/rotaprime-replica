import { minutosEntre, SLA_PARADA_MIN } from "./domain";
import { podeAcessarGestao, type AppRole } from "./auth";
import type { IncidenteOperacional } from "@/components/dashboard/IncidentesTicker";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface RotaPainel {
  id: string;
  nome: string;
  data: string;
  estado: string;
  valor_por_parada: number | string | null;
  estafeta_id?: string | null;
  vehicle_id?: string | null;
}

export interface ParadaPainel {
  id: string;
  route_id: string;
  ordem: number;
  cliente: string;
  morada: string;
  estado: string;
  lat?: number | null;
  lng?: number | null;
  iniciada_em?: string | null;
  concluida_em?: string | null;
  tipo?: string | null;
}

export interface CustoPainel {
  id?: string;
  valor: number | string;
  estado?: string | null;
  route_id?: string | null;
  data?: string | null;
}

export interface VeiculoPainel {
  id: string;
  matricula: string;
  estado: string;
}

export interface FiltrosPainel {
  rotaId?: string;
  estado?: string;
  estafetaId?: string;
  veiculoId?: string;
  busca?: string;
  agora?: Date;
}

export interface KpisPainelResultado {
  rotasFiltradas: RotaPainel[];
  idsFiltrados: Set<string>;
  paradasFiltradas: ParadaPainel[];
  paradasPorRota: Map<string, ParadaPainel[]>;
  totalParadas: number;
  concluidas: number;
  insucessos: number;
  pendentes: number;
  emAtraso: Array<ParadaPainel & { minutosNoLocal: number }>;
  taxaConclusao: number;
  permanenciasMin: number[];
  permanenciaMedia: number | null;
  slaCumprido: number | null;
  proventos: number;
  totalCustos: number;
  totalDespesas: number;
  resultadoLiquido: number;
  carrinhasAtivas: number;
}

/**
 * Agregação pura e determinística dos indicadores do painel de controlo.
 * Não muta dados de entrada e utiliza indexação O(N) com Map.
 */
export function calcularKpisPainel(
  rotas: RotaPainel[] = [],
  paradas: ParadaPainel[] = [],
  custos: CustoPainel[] = [],
  veiculos: VeiculoPainel[] = [],
  filtros: FiltrosPainel = {},
): KpisPainelResultado {
  const rotaIdFiltro = filtros.rotaId && filtros.rotaId !== "todas" ? filtros.rotaId : null;
  const estadoFiltro = filtros.estado && filtros.estado !== "todos" ? filtros.estado : null;
  const estafetaIdFiltro =
    filtros.estafetaId && filtros.estafetaId !== "todos" ? filtros.estafetaId : null;
  const veiculoIdFiltro =
    filtros.veiculoId && filtros.veiculoId !== "todos" ? filtros.veiculoId : null;
  const buscaFiltro = filtros.busca?.trim().toLowerCase() || null;
  const agoraIso = (filtros.agora ?? new Date()).toISOString();

  // 1. Filtrar rotas
  const rotasFiltradas = rotas.filter((r) => {
    if (rotaIdFiltro && r.id !== rotaIdFiltro) return false;
    if (estadoFiltro && r.estado !== estadoFiltro) return false;
    if (estafetaIdFiltro && r.estafeta_id !== estafetaIdFiltro) return false;
    if (veiculoIdFiltro && r.vehicle_id !== veiculoIdFiltro) return false;
    if (buscaFiltro && !r.nome.toLowerCase().includes(buscaFiltro)) return false;
    return true;
  });

  const idsFiltrados = new Set(rotasFiltradas.map((r) => r.id));

  // 2. Indexar paradas por rota em O(N)
  const paradasPorRota = new Map<string, ParadaPainel[]>();
  const paradasFiltradas: ParadaPainel[] = [];

  for (const s of paradas) {
    let listaRota = paradasPorRota.get(s.route_id);
    if (!listaRota) {
      listaRota = [];
      paradasPorRota.set(s.route_id, listaRota);
    }
    listaRota.push(s);

    if (idsFiltrados.has(s.route_id)) {
      paradasFiltradas.push(s);
    }
  }

  // 3. Contabilizar estados e SLA
  let concluidas = 0;
  let insucessos = 0;
  let pendentes = 0;
  const permanenciasMin: number[] = [];
  const emAtraso: Array<ParadaPainel & { minutosNoLocal: number }> = [];

  for (const s of paradasFiltradas) {
    if (s.estado === "concluida") {
      concluidas++;
      if (s.iniciada_em && s.concluida_em) {
        const duracao = minutosEntre(s.iniciada_em, s.concluida_em);
        if (duracao != null && duracao >= 0) {
          permanenciasMin.push(duracao);
        }
      }
    } else if (s.estado === "insucesso" || s.estado === "reversa") {
      insucessos++;
    } else if (s.estado === "pendente") {
      pendentes++;
    }

    // Alertas de SLA para paradas em curso ou que estouraram o tempo
    if (s.estado === "em_curso" && s.iniciada_em) {
      const fimContagem = s.concluida_em || agoraIso;
      const duracao = minutosEntre(s.iniciada_em, fimContagem) ?? 0;
      if (duracao > SLA_PARADA_MIN) {
        emAtraso.push({ ...s, minutosNoLocal: duracao });
      }
    }
  }

  const totalParadas = paradasFiltradas.length;
  const taxaConclusao = totalParadas > 0 ? Math.round((concluidas / totalParadas) * 100) : 0;

  // SLA e Permanência Média: retornam null se não houver paradas concluídas com tempo registrado
  let slaCumprido: number | null = null;
  let permanenciaMedia: number | null = null;

  if (permanenciasMin.length > 0) {
    const somaMinutos = permanenciasMin.reduce((acc, m) => acc + m, 0);
    permanenciaMedia = Math.round(somaMinutos / permanenciasMin.length);

    const dentroDoSla = permanenciasMin.filter((m) => m <= SLA_PARADA_MIN).length;
    slaCumprido = Math.round((dentroDoSla / permanenciasMin.length) * 100);
  }

  // 4. Proventos das rotas filtradas
  const proventos = rotasFiltradas.reduce((total, rota) => {
    const paradasDaRota = paradasPorRota.get(rota.id) ?? [];
    const feitas = paradasDaRota.filter((s) => s.estado === "concluida").length;
    const tarifa = Number(rota.valor_por_parada ?? 0);
    return total + feitas * tarifa;
  }, 0);

  // 5. Custos operacionais do período (excluindo despesas rejeitadas e aplicando filtros de rota se ativos)
  const custosValidos = custos.filter((c) => {
    if (c.estado === "rejeitado") return false;
    if (rotaIdFiltro && c.route_id !== rotaIdFiltro) return false;
    if (
      (estadoFiltro || estafetaIdFiltro || veiculoIdFiltro || buscaFiltro) &&
      c.route_id &&
      !idsFiltrados.has(c.route_id)
    ) {
      return false;
    }
    return true;
  });

  const totalCustos = custosValidos.reduce((acc, c) => acc + Number(c.valor ?? 0), 0);
  const totalDespesas = custosValidos.length;
  const resultadoLiquido = proventos - totalCustos;

  // 6. Veículos ativos
  const carrinhasAtivas = veiculos.filter((v) => v.estado === "ativa").length;

  return {
    rotasFiltradas,
    idsFiltrados,
    paradasFiltradas,
    paradasPorRota,
    totalParadas,
    concluidas,
    insucessos,
    pendentes,
    emAtraso,
    taxaConclusao,
    permanenciasMin,
    permanenciaMedia,
    slaCumprido,
    proventos,
    totalCustos,
    totalDespesas,
    resultadoLiquido,
    carrinhasAtivas,
  };
}

/**
 * Gera lista de incidentes operacionais para o Ticker em tempo real.
 */
export function gerarIncidentesPainel(
  paradas: ParadaPainel[] = [],
  emAtraso: Array<ParadaPainel & { minutosNoLocal: number }> = [],
): IncidenteOperacional[] {
  const itens: IncidenteOperacional[] = [];

  for (const s of paradas) {
    if (s.estado === "insucesso") {
      itens.push({
        id: `ins-${s.id}`,
        tipo: "insucesso",
        titulo: `Insucesso: #${s.ordem} ${s.cliente}`,
        detalhe: s.morada,
        horaIso: s.concluida_em,
        rotaId: s.route_id,
        paradaId: s.id,
      });
    }
  }

  for (const s of emAtraso) {
    itens.push({
      id: `sla-${s.id}`,
      tipo: "sla_atraso",
      titulo: `Atraso SLA: #${s.ordem} ${s.cliente}`,
      detalhe: `${s.minutosNoLocal} min no local (limite ${SLA_PARADA_MIN} min)`,
      horaIso: s.iniciada_em,
      rotaId: s.route_id,
      paradaId: s.id,
    });
  }

  return itens;
}

/**
 * Limite padrão de linhas devolvido pelo PostgREST antes de truncar a resposta.
 */
export const LIMITE_PAGINA_POSTGREST = 1000;

interface PaginaPostgrest<T> {
  data: T[] | null;
  error: { message: string } | null;
}

/**
 * Percorre páginas de 1000 em 1000 até receber uma página incompleta, evitando a
 * truncagem silenciosa do PostgREST. `buscarPagina` recebe o deslocamento e o
 * tamanho da página e devolve a consulta já montada com `.range()`.
 */
export async function buscarTodasPaginas<T>(
  buscarPagina: (de: number, limite: number) => PromiseLike<PaginaPostgrest<T>>,
  limite: number = LIMITE_PAGINA_POSTGREST,
): Promise<T[]> {
  const todas: T[] = [];
  let de = 0;

  for (;;) {
    const { data, error } = await buscarPagina(de, limite);
    if (error) throw error;
    const linhas = data ?? [];
    todas.push(...linhas);

    if (linhas.length < limite) return todas;
    de += limite;
  }
}

/**
 * Busca paradas em lotes particionados para evitar limites de URL PostgREST
 * e garantir paginação completa caso ultrapasse 1000 paradas.
 */
export async function buscarParadasPorRotas(
  supabaseClient: SupabaseClient,
  routeIds: string[],
  tamanhoLote = 60,
): Promise<ParadaPainel[]> {
  if (routeIds.length === 0) return [];

  const todasParadas: ParadaPainel[] = [];

  for (let i = 0; i < routeIds.length; i += tamanhoLote) {
    const chunk = routeIds.slice(i, i + tamanhoLote);

    const paradas = await buscarTodasPaginas<ParadaPainel>((de, limite) =>
      supabaseClient
        .from("stops")
        .select(
          "id, route_id, ordem, cliente, morada, estado, lat, lng, iniciada_em, concluida_em, tipo",
        )
        .in("route_id", chunk)
        .order("ordem")
        .range(de, de + limite - 1),
    );

    todasParadas.push(...paradas);
  }

  return todasParadas;
}

/**
 * Determina o destino de redirecionamento para acesso ao painel de controlo.
 * Retorna "/auth" se não houver usuário autenticado, "/app" em caso de erro na
 * consulta de permissões (fail-closed) ou se o usuário não possuir papel de gestão
 * (ex: estafeta). Retorna null se o acesso for autorizado.
 */
export function destinoAcessoPainel(
  user: { id: string } | null | undefined,
  roles: AppRole[] | string[] | null | undefined,
  erro?: unknown,
): string | null {
  if (!user) {
    return "/auth";
  }

  if (erro) {
    return "/app";
  }

  const papeis = (roles ?? []) as AppRole[];
  if (!podeAcessarGestao(papeis)) {
    return "/app";
  }

  return null;
}

export interface EstadoConsultasPainel {
  rotas: { isPending: boolean; isError?: boolean; data?: unknown };
  paradas: { isPending: boolean; isLoading?: boolean; isError?: boolean };
  veiculos: { isPending: boolean; isError?: boolean };
  perfis: { isPending: boolean; isError?: boolean };
  custos: { isPending: boolean; isError?: boolean };
}

/**
 * Calcula se os indicadores e listas do painel devem exibir o skeleton de carregamento.
 * Ignora o estado pendente de consultas dependentes (ex: paradas) quando a consulta
 * primária (rotas) falhou, evitando que o painel fique em skeleton perpétuo junto
 * ao alerta de erro de sincronização.
 */
export function calcularEstaCarregandoPainel(consultas: EstadoConsultasPainel): boolean {
  if (consultas.rotas.isError) {
    return false;
  }

  const paradasCarregando = Boolean(
    consultas.paradas.isLoading ?? (consultas.rotas.data && consultas.paradas.isPending),
  );

  return (
    consultas.rotas.isPending ||
    paradasCarregando ||
    consultas.veiculos.isPending ||
    consultas.perfis.isPending ||
    consultas.custos.isPending
  );
}

export interface PerfilPainel {
  id: string;
  nome: string | null;
}

export interface PapelUsuario {
  user_id: string;
  role: string;
}

/**
 * Restringe o seletor "Estafeta" aos perfis com papel `estafeta` em user_roles.
 * Sem o filtro, gestores e administradores aparecem no seletor e, ao serem
 * escolhidos, devolvem sempre zero rotas — erro aparente de dados (A-008).
 */
export function filtrarPerfisEstafeta(
  perfis: PerfilPainel[],
  papeis: PapelUsuario[],
): PerfilPainel[] {
  const idsEstafeta = new Set(
    papeis.filter((papel) => papel.role === "estafeta").map((papel) => papel.user_id),
  );
  return perfis.filter((perfil) => idsEstafeta.has(perfil.id));
}

/** Formato de data aceite na URL: YYYY-MM-DD, o único comparável com a coluna `date`. */
export const REGEX_DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Indica se o valor é uma data ISO YYYY-MM-DD realmente existente no calendário.
 * Sem esta checagem, `?inicio=abc` chega intacto ao `.gte`/`.lte` e o PostgREST
 * devolve erro; `?inicio=2026-02-31` passa num regex frouxo e produz um painel
 * vazio sem explicação (A-009).
 */
export function ehDataIsoValida(valor: string | null | undefined): valor is string {
  if (typeof valor !== "string" || !REGEX_DATA_ISO.test(valor)) return false;

  const [ano = 0, mes = 0, dia = 0] = valor.split("-").map(Number);
  if (mes < 1 || mes > 12) return false;

  // `Date.UTC(ano, mes, 0)` devolve o último dia do mês `mes` (mes é 1-based).
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  return dia >= 1 && dia <= diasNoMes;
}

export interface PeriodoUrlPainel {
  inicio: string | null | undefined;
  fim: string | null | undefined;
}

/**
 * Converte as datas da URL num período utilizável: descarta o que não é uma data
 * ISO válida (usando `hoje` como padrão) e troca as datas quando `inicio > fim`.
 * Garante que nenhuma comparação `.gte`/`.lte` receba lixo e que o intervalo
 * chegue ao PostgREST sempre ordenado (A-009).
 */
export function normalizarPeriodoPainel(
  url: PeriodoUrlPainel,
  hoje: string,
): { inicio: string; fim: string } {
  const inicio = ehDataIsoValida(url.inicio) ? url.inicio : hoje;
  const fim = ehDataIsoValida(url.fim) ? url.fim : hoje;

  return inicio <= fim ? { inicio, fim } : { inicio: fim, fim: inicio };
}
