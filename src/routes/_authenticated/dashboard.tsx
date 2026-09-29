import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import {
  DataRow,
  FilterBar,
  FiltroSelect,
  KpiStrip,
  PeriodoFiltro,
  StatusBadge,
  exportarRelatorioPdf,
  hojeISO,
  BotaoExportarPdf,
  StatSkeleton,
  ListSkeleton,
  Paginacao,
  usePaginacao,
  SearchInput,
  type FiltroAtivo,
  type Periodo,
} from "@/shared";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { AlertCircle, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { podeAcessarGestao, type AppRole } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { euro, minutosEntre, ROUTE_ESTADOS, SLA_PARADA_MIN, STOP_ESTADOS } from "@/lib/domain";
import { IncidentesTicker } from "@/components/dashboard/IncidentesTicker";
import {
  calcularKpisPainel,
  calcularEstaCarregandoPainel,
  gerarIncidentesPainel,
  buscarParadasPorRotas,
  buscarTodasPaginas,
  destinoAcessoPainel,
  filtrarPerfisEstafeta,
  normalizarPeriodoPainel,
  REGEX_DATA_ISO,
  type RotaPainel,
  type CustoPainel,
  type VeiculoPainel,
} from "@/lib/painel";

const dashboardSearchSchema = z.object({
  inicio: z
    .string()
    .regex(REGEX_DATA_ISO, "Data de início inválida: use YYYY-MM-DD")
    .optional()
    .catch(undefined),
  fim: z
    .string()
    .regex(REGEX_DATA_ISO, "Data de fim inválida: use YYYY-MM-DD")
    .optional()
    .catch(undefined),
  estado: z.string().optional(),
  rotaId: z.string().optional(),
  estafetaId: z.string().optional(),
  veiculoId: z.string().optional(),
  busca: z.string().optional(),
});

export const Route = createFileRoute("/_authenticated/dashboard")({
  validateSearch: dashboardSearchSchema,
  beforeLoad: async () => {
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    const destinoSemUser = destinoAcessoPainel(user, [], userErr);
    if (destinoSemUser) {
      throw redirect({ to: destinoSemUser });
    }

    const { data: rolesData, error: rolesErr } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user!.id);

    if (rolesErr) {
      console.warn("[Dashboard:beforeLoad] Erro ao consultar permissões:", rolesErr);
    }

    const roles = (rolesData ?? []).map((r) => r.role as AppRole);
    const destino = destinoAcessoPainel(user, roles, rolesErr);
    if (destino) {
      throw redirect({ to: destino });
    }
  },
  head: () => ({
    meta: [
      { title: "Painel de controlo" },
      {
        name: "description",
        content: "Indicadores operacionais, financeiros e alertas de SLA do dia.",
      },
      { property: "og:title", content: "Painel de controlo" },
      { property: "og:description", content: "Indicadores operacionais e alertas de SLA do dia." },
    ],
  }),
  pendingComponent: DashboardPending,
  errorComponent: DashboardError,
  component: Dashboard,
});

function DashboardPending() {
  return (
    <AdminShell
      titulo="Painel de controlo"
      descricao="Indicadores operacionais, financeiros e de serviço por período."
    >
      <div className="space-y-4">
        <StatSkeleton quantidade={6} />
        <StatSkeleton quantidade={4} />
        <ListSkeleton linhas={5} />
      </div>
    </AdminShell>
  );
}

function DashboardError({ error, reset }: { error: unknown; reset?: () => void }) {
  return (
    <AdminShell
      titulo="Painel de controlo"
      descricao="Indicadores operacionais, financeiros e de serviço por período."
    >
      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="size-5" />
            <CardTitle className="text-base">Erro ao carregar o painel</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Ocorreu uma falha na obtenção dos indicadores operacionais:{" "}
            {error instanceof Error ? error.message : String(error)}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => (reset ? reset() : window.location.reload())}
          >
            <RefreshCw className="mr-1.5 size-4" />
            Tentar novamente
          </Button>
        </CardContent>
      </Card>
    </AdminShell>
  );
}

function Dashboard() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const hoje = hojeISO();
  const periodo: Periodo = useMemo(
    () => normalizarPeriodoPainel({ inicio: search.inicio, fim: search.fim }, hoje),
    [search.inicio, search.fim, hoje],
  );

  const { inicio, fim } = periodo;
  const estado = search.estado ?? "todos";
  const rotaId = search.rotaId ?? "todas";
  const estafetaId = search.estafetaId ?? "todos";
  const veiculoId = search.veiculoId ?? "todos";
  const busca = search.busca ?? "";

  const setPeriodo = (p: Periodo) => {
    void navigate({
      search: (ant: Record<string, string | undefined>) => ({
        ...ant,
        inicio: p.inicio,
        fim: p.fim,
      }),
      replace: true,
    });
  };

  const setEstado = (novoEstado: string) => {
    void navigate({
      search: (ant: Record<string, string | undefined>) => ({
        ...ant,
        estado: novoEstado === "todos" ? undefined : novoEstado,
      }),
      replace: true,
    });
  };

  const setRotaId = (novaRota: string) => {
    void navigate({
      search: (ant: Record<string, string | undefined>) => ({
        ...ant,
        rotaId: novaRota === "todas" ? undefined : novaRota,
      }),
      replace: true,
    });
  };

  const setEstafetaId = (novoEstafeta: string) => {
    void navigate({
      search: (ant: Record<string, string | undefined>) => ({
        ...ant,
        estafetaId: novoEstafeta === "todos" ? undefined : novoEstafeta,
      }),
      replace: true,
    });
  };

  const setVeiculoId = (novoVeiculo: string) => {
    void navigate({
      search: (ant: Record<string, string | undefined>) => ({
        ...ant,
        veiculoId: novoVeiculo === "todos" ? undefined : novoVeiculo,
      }),
      replace: true,
    });
  };

  const setBusca = (novaBusca: string) => {
    void navigate({
      search: (ant: Record<string, string | undefined>) => ({
        ...ant,
        busca: novaBusca.trim() ? novaBusca : undefined,
      }),
      replace: true,
    });
  };

  // 1. Consulta de Rotas do período (com polling de 30s)
  const rotas = useQuery({
    queryKey: ["rotas-painel", inicio, fim],
    refetchInterval: 30_000,
    queryFn: async () => {
      return await buscarTodasPaginas<RotaPainel>((de, limite) =>
        supabase
          .from("delivery_routes")
          .select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id")
          .gte("data", inicio)
          .lte("data", fim)
          .order("nome")
          .range(de, de + limite - 1),
      );
    },
  });

  const rotaIds = useMemo(() => (rotas.data ?? []).map((r) => r.id), [rotas.data]);
  const rotaIdsKey = rotaIds.join(",");

  // 2. Consulta de Paradas em lote (chunking seguro e paginação contra limites PostgREST)
  const paradas = useQuery({
    queryKey: ["paradas-painel", rotaIdsKey],
    enabled: !!rotas.data,
    refetchInterval: 30_000,
    queryFn: async () => {
      if (rotaIds.length === 0) return [];
      return await buscarParadasPorRotas(supabase, rotaIds);
    },
  });

  // 3. Consulta de Veículos
  const veiculos = useQuery({
    queryKey: ["veiculos-painel"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("id, matricula, estado");
      if (error) throw error;
      return (data ?? []) as VeiculoPainel[];
    },
  });

  // 4. Consulta de Estafetas / Perfis (restrita ao papel estafeta)
  const perfis = useQuery({
    queryKey: ["perfis-painel"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const [papeis, perfisBrutos] = await Promise.all([
        supabase.from("user_roles").select("user_id, role"),
        supabase.from("profiles").select("id, nome").order("nome"),
      ]);
      if (papeis.error) throw papeis.error;
      if (perfisBrutos.error) throw perfisBrutos.error;
      return filtrarPerfisEstafeta(perfisBrutos.data ?? [], papeis.data ?? []);
    },
  });

  // 5. Consulta de Custos (excluindo rejeitados e trazendo route_id para filtros de rota)
  const custos = useQuery({
    queryKey: ["custos-painel", inicio, fim],
    refetchInterval: 60_000,
    queryFn: async () => {
      return await buscarTodasPaginas<CustoPainel>((de, limite) =>
        supabase
          .from("expenses")
          .select("id, valor, estado, route_id, data")
          .neq("estado", "rejeitado")
          .gte("data", inicio)
          .lte("data", fim)
          .range(de, de + limite - 1),
      );
    },
  });

  // 6. Relógio para atualização de SLA e timestamp ao vivo
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setAgora(new Date());
    }, 15_000);
    return () => clearInterval(timer);
  }, []);

  // 7. Cálculo memoizado de KPIs e Incidentes (agregação pura)
  const kpis = useMemo(() => {
    return calcularKpisPainel(
      rotas.data ?? [],
      paradas.data ?? [],
      custos.data ?? [],
      veiculos.data ?? [],
      { rotaId, estado, estafetaId, veiculoId, busca, agora },
    );
  }, [
    rotas.data,
    paradas.data,
    custos.data,
    veiculos.data,
    rotaId,
    estado,
    estafetaId,
    veiculoId,
    busca,
    agora,
  ]);

  const paginacaoRotas = usePaginacao(kpis.rotasFiltradas, 10);

  const incidentes = useMemo(() => {
    return gerarIncidentesPainel(kpis.paradasFiltradas, kpis.emAtraso);
  }, [kpis.paradasFiltradas, kpis.emAtraso]);

  // Opções e filtros
  const opcoesEstado = [
    { valor: "todos", label: "Todos os estados" },
    ...Object.entries(ROUTE_ESTADOS).map(([valor, item]) => ({ valor, label: item.label })),
  ];
  const opcoesRota = [
    { valor: "todas", label: "Todas as rotas" },
    ...(rotas.data ?? []).map((r) => ({ valor: r.id, label: r.nome })),
  ];
  const opcoesEstafeta = [
    { valor: "todos", label: "Todos os estafetas" },
    ...(perfis.data ?? []).map((p) => ({ valor: p.id, label: p.nome || "Sem nome" })),
  ];
  const opcoesVeiculo = [
    { valor: "todos", label: "Todas as viaturas" },
    ...(veiculos.data ?? []).map((v) => ({ valor: v.id, label: v.matricula })),
  ];

  const filtrosAtivos: FiltroAtivo[] = [];
  if (estado !== "todos") {
    filtrosAtivos.push({
      id: "estado",
      label: `Estado: ${ROUTE_ESTADOS[estado as keyof typeof ROUTE_ESTADOS]?.label ?? estado}`,
      onRemover: () => setEstado("todos"),
    });
  }
  if (rotaId !== "todas") {
    filtrosAtivos.push({
      id: "rota",
      label: `Rota: ${(rotas.data ?? []).find((r) => r.id === rotaId)?.nome ?? "selecionada"}`,
      onRemover: () => setRotaId("todas"),
    });
  }
  if (estafetaId !== "todos") {
    filtrosAtivos.push({
      id: "estafeta",
      label: `Estafeta: ${(perfis.data ?? []).find((p) => p.id === estafetaId)?.nome ?? "selecionado"}`,
      onRemover: () => setEstafetaId("todos"),
    });
  }
  if (veiculoId !== "todos") {
    filtrosAtivos.push({
      id: "veiculo",
      label: `Viatura: ${(veiculos.data ?? []).find((v) => v.id === veiculoId)?.matricula ?? "selecionada"}`,
      onRemover: () => setVeiculoId("todos"),
    });
  }
  if (busca) {
    filtrosAtivos.push({
      id: "busca",
      label: `Pesquisa: "${busca}"`,
      onRemover: () => setBusca(""),
    });
  }

  const limparFiltros = () => {
    void navigate({
      search: {},
      replace: true,
    });
  };

  const recarregarTodos = () => {
    void rotas.refetch();
    void paradas.refetch();
    void veiculos.refetch();
    void perfis.refetch();
    void custos.refetch();
  };

  const estaCarregando = calcularEstaCarregandoPainel({
    rotas,
    paradas,
    veiculos,
    perfis,
    custos,
  });
  const temErro =
    rotas.isError || paradas.isError || veiculos.isError || perfis.isError || custos.isError;
  const erroMsg =
    rotas.error?.message ||
    paradas.error?.message ||
    veiculos.error?.message ||
    perfis.error?.message ||
    custos.error?.message;

  // Rótulos dinâmicos conforme período
  const isHoje = inicio === hojeISO() && fim === hojeISO();
  const rotuloRotas = isHoje ? "Rotas de hoje" : `Rotas do período (${inicio} a ${fim})`;
  const rotuloCustos = isHoje
    ? "Custos operacionais de hoje"
    : rotaId !== "todas"
      ? "Custos da rota no período"
      : "Custos operacionais do período";
  const rotuloSemRotas = isHoje
    ? "Ainda não há rotas para hoje."
    : "Ainda não há rotas registadas para o período selecionado.";

  const percentagem = (parte: number, total: number) =>
    total ? Math.round((parte / total) * 100) : 0;

  const slaFormatado = kpis.slaCumprido !== null ? `${kpis.slaCumprido}%` : "—";
  const slaContexto =
    kpis.permanenciasMin.length > 0
      ? `Meta de ${SLA_PARADA_MIN} min por parada`
      : "Sem paradas concluídas no período";
  const slaTone =
    kpis.slaCumprido !== null ? (kpis.slaCumprido >= 90 ? "success" : "destructive") : "muted";

  const permMediaFormatada = kpis.permanenciaMedia !== null ? `${kpis.permanenciaMedia} min` : "—";

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Painel de Controlo — Indicadores Operacionais e Financeiros",
      subtitulo: `Período selecionado: ${inicio} a ${fim}`,
      departamento: "Direção de Operações & Gestão DSP",
      kpis: [
        { label: "Rotas Filtradas", valor: kpis.rotasFiltradas.length },
        { label: "Total Paradas", valor: kpis.totalParadas },
        { label: "Concluídas", valor: kpis.concluidas },
        { label: "Taxa Conclusão", valor: `${kpis.taxaConclusao}%` },
        { label: "Resultado Líquido", valor: euro(kpis.resultadoLiquido) },
      ],
      colunas: ["Rota", "Data", "Estado", "Concluídas", "Total Paradas"],
      linhas: kpis.rotasFiltradas.map((r) => {
        const paradasRota = kpis.paradasPorRota.get(r.id) ?? [];
        return [
          r.nome,
          r.data,
          ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS]?.label ?? r.estado,
          String(paradasRota.filter((s) => s.estado === "concluida").length),
          String(paradasRota.length),
        ];
      }),
      nomeArquivo: `prime-router-painel-controlo-${inicio}-${fim}`,
    });
    toast.success("Relatório PDF descarregado com sucesso.");
  };

  return (
    <AdminShell
      titulo="Painel de controlo"
      descricao="Indicadores operacionais, financeiros e de serviço por período."
      acoes={<BotaoExportarPdf onExportar={exportarPdf} />}
    >
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <div className="flex w-full flex-col gap-2.5">
          {/* Linha 1: Pesquisa Rápida e Filtro de Período */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full">
            <div className="flex-1 min-w-0">
              <SearchInput
                placeholder="Pesquisar rota por nome…"
                valor={busca}
                onChange={setBusca}
                className="w-full sm:w-full sm:max-w-none"
              />
            </div>
            <div className="shrink-0 w-full sm:w-auto">
              <PeriodoFiltro valor={periodo} onChange={setPeriodo} idPrefixo="painel" />
            </div>
          </div>

          {/* Linha 2: Seletores Operacionais em Grid Simétrico */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
            <FiltroSelect
              rotulo="Estado"
              valor={estado}
              onChange={setEstado}
              opcoes={opcoesEstado}
              className="w-full min-w-0"
            />
            <FiltroSelect
              rotulo="Rota"
              valor={rotaId}
              onChange={setRotaId}
              opcoes={opcoesRota}
              className="w-full min-w-0"
            />
            <FiltroSelect
              rotulo="Estafeta"
              valor={estafetaId}
              onChange={setEstafetaId}
              opcoes={opcoesEstafeta}
              className="w-full min-w-0"
            />
            <FiltroSelect
              rotulo="Viatura"
              valor={veiculoId}
              onChange={setVeiculoId}
              opcoes={opcoesVeiculo}
              className="w-full min-w-0"
            />
          </div>
        </div>
      </FilterBar>

      {temErro ? (
        <Card className="mb-4 border-destructive/30 bg-destructive/5">
          <CardHeader className="py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                <span className="font-semibold text-sm">
                  Falha na sincronização dos dados do painel
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={recarregarTodos}
                className="h-8 gap-1.5 text-xs"
              >
                <RefreshCw className="size-3.5" />
                Recarregar
              </Button>
            </div>
          </CardHeader>
          <CardContent className="py-2 text-xs text-muted-foreground">
            {erroMsg ?? "Não foi possível carregar as informações mais recentes do servidor."}
          </CardContent>
        </Card>
      ) : null}

      <div id="relatorio-painel">
        <div className="mb-4 hidden print:block">
          <h2 className="text-xl font-bold">Prime Router — Relatório operacional</h2>
          <p className="text-sm text-muted-foreground">
            Período de {inicio} a {fim}
          </p>
        </div>

        <div className="mb-4">
          <IncidentesTicker incidentes={incidentes} ultimaAtualizacao={agora} />
        </div>

        {estaCarregando ? (
          <div className="space-y-4">
            <StatSkeleton quantidade={6} />
            <StatSkeleton quantidade={4} />
            <ListSkeleton linhas={4} />
          </div>
        ) : (
          <>
            <KpiStrip
              ariaLabel="Indicadores de produção"
              itens={[
                { label: "Rotas", valor: String(kpis.rotasFiltradas.length) },
                { label: "Paradas", valor: String(kpis.totalParadas) },
                { label: "Concluídas", valor: String(kpis.concluidas) },
                {
                  label: "Taxa de conclusão",
                  valor: `${kpis.taxaConclusao}%`,
                  contexto: `${kpis.concluidas} de ${kpis.totalParadas} paradas`,
                  tone: kpis.totalParadas ? "success" : "muted",
                },
                {
                  label: "Insucessos / reversa",
                  valor: String(kpis.insucessos),
                  contexto: `${percentagem(kpis.insucessos, kpis.totalParadas)}% das paradas`,
                  tone: kpis.insucessos ? "destructive" : "muted",
                },
                {
                  label: "Carrinhas ativas",
                  valor: String(kpis.carrinhasAtivas),
                  contexto: `de ${(veiculos.data ?? []).length} na frota`,
                },
              ]}
            />

            <div className="mt-4 space-y-4">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Alertas de SLA & Desempenho
                </h3>
                <KpiStrip
                  ariaLabel="Alertas de SLA e Desempenho"
                  itens={[
                    {
                      label: "Alertas críticos",
                      valor: String(kpis.emAtraso.length),
                      contexto: kpis.emAtraso.length
                        ? `Acima de ${SLA_PARADA_MIN} min no local`
                        : "Nenhum atraso crítico",
                      tone: kpis.emAtraso.length ? "destructive" : "success",
                    },
                    {
                      label: "SLA cumprido",
                      valor: slaFormatado,
                      contexto: slaContexto,
                      tone: slaTone,
                    },
                    {
                      label: "Permanência média",
                      valor: permMediaFormatada,
                      contexto: `${kpis.permanenciasMin.length} paradas com tempo registado`,
                    },
                    {
                      label: "Pendentes",
                      valor: String(kpis.pendentes),
                      contexto: `${percentagem(kpis.pendentes, kpis.totalParadas)}% das paradas`,
                      tone: kpis.pendentes ? "warning" : "muted",
                    },
                  ]}
                />

                {kpis.emAtraso.length > 0 ? (
                  <Card className="mt-2 border-destructive/20 bg-destructive/5">
                    <CardHeader className="py-2.5">
                      <CardTitle className="text-xs font-semibold text-destructive">
                        Paradas em atraso crítico ({kpis.emAtraso.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1.5 pb-2.5 text-xs">
                      {kpis.emAtraso.map((s) => (
                        <div key={s.id} className="flex items-center justify-between gap-2">
                          <span className="truncate text-foreground font-medium">
                            #{s.ordem} {s.cliente}
                          </span>
                          <StatusBadge
                            tone="destructive"
                            label={`${s.minutosNoLocal} min no local`}
                          />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ) : null}
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Financeiro do período
                </h3>
                <KpiStrip
                  ariaLabel="Financeiro do período"
                  itens={[
                    {
                      label: "Proventos estimados",
                      valor: euro(kpis.proventos),
                      contexto: "Por paradas atendidas",
                      tone: "info",
                    },
                    {
                      label: rotuloCustos,
                      valor: euro(kpis.totalCustos),
                      contexto: `${kpis.totalDespesas} despesas registadas`,
                      tone: kpis.totalCustos > 0 ? "warning" : "muted",
                    },
                    {
                      label: "Resultado operacional",
                      valor: euro(kpis.resultadoLiquido),
                      contexto:
                        kpis.proventos > 0
                          ? `${Math.round((kpis.resultadoLiquido / kpis.proventos) * 100)}% de margem líquida`
                          : "Sem proventos no período",
                      tone: kpis.resultadoLiquido >= 0 ? "success" : "destructive",
                    },
                  ]}
                />
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-foreground">{rotuloRotas}</h3>
                  <p className="text-xs text-muted-foreground">
                    A exibir {paginacaoRotas.visiveis.length} de {kpis.rotasFiltradas.length} rotas
                    filtradas
                  </p>
                </div>
                <Link to="/rotas" className="text-xs font-medium text-primary hover:underline">
                  Gestão de rotas →
                </Link>
              </div>

              <Card className="overflow-hidden">
                <CardContent className="divide-y divide-border p-0">
                  {kpis.rotasFiltradas.length === 0 ? (
                    <div className="p-8 text-center text-sm text-muted-foreground">
                      <p>{rotuloSemRotas}</p>
                      <Link
                        to="/rotas"
                        className="mt-2 inline-block font-semibold text-primary underline"
                      >
                        Criar rota
                      </Link>
                    </div>
                  ) : (
                    paginacaoRotas.visiveis.map((r) => {
                      const paradasDaRota = kpis.paradasPorRota.get(r.id) ?? [];
                      const total = paradasDaRota.length;
                      const feitas = paradasDaRota.filter((s) => s.estado === "concluida").length;
                      const e = ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS];
                      const pct = total ? Math.round((feitas / total) * 100) : 0;
                      return (
                        <Link
                          key={r.id}
                          to="/rotas/$id"
                          params={{ id: r.id }}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-accent/60"
                        >
                          <div className="min-w-0">
                            <span className="truncate text-sm font-semibold text-foreground">
                              {r.nome}
                            </span>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {r.data} · {euro(Number(r.valor_por_parada))} por parada
                            </p>
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <div className="text-right">
                              <span className="numeric-data font-medium">
                                {feitas}/{total}
                              </span>
                              <span className="ml-1 text-xs text-muted-foreground">({pct}%)</span>
                            </div>
                            <StatusBadge label={e?.label ?? r.estado} tone={e?.tone ?? "muted"} />
                          </div>
                        </Link>
                      );
                    })
                  )}
                </CardContent>
              </Card>

              {kpis.rotasFiltradas.length > 0 ? <Paginacao estado={paginacaoRotas} /> : null}
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Estados das paradas:{" "}
              {Object.values(STOP_ESTADOS)
                .map((s) => s.label)
                .join(" · ")}
            </p>
          </>
        )}
      </div>
    </AdminShell>
  );
}
