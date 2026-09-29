import { createFileRoute, redirect } from "@tanstack/react-router";
import {
  exportarRelatorioPdf,
  hojeISO,
  BotaoExportarPdf,
  Paginacao,
  usePaginacao,
  StatSkeleton,
  ListSkeleton,
  type Periodo,
} from "@/shared";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { type AppRole } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";
import { euro, ROUTE_ESTADOS, STOP_ESTADOS } from "@/lib/domain";
import { IncidentesTicker } from "@/components/dashboard/IncidentesTicker";
import { PainelSla } from "@/components/dashboard/PainelSla";
import { PainelFinanceiro } from "@/components/dashboard/PainelFinanceiro";
import { PainelListaRotas } from "@/components/dashboard/PainelListaRotas";
import { PainelBarraFiltros } from "@/components/dashboard/PainelBarraFiltros";
import { PainelKpisProducao } from "@/components/dashboard/PainelKpisProducao";
import { PainelAlertaErro } from "@/components/dashboard/PainelAlertaErro";
import { usePainelFiltros } from "@/components/dashboard/usePainelFiltros";
import { DashboardPending, DashboardError } from "@/components/dashboard/DashboardEstados";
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
  ssr: false,
  validateSearch: dashboardSearchSchema,
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (!user || userErr) {
      const destinoSemUser = destinoAcessoPainel(null, [], userErr);
      throw redirect({ to: destinoSemUser ?? "/auth" });
    }

    const { data: rolesData, error: rolesErr } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    if (rolesErr) console.warn("[Dashboard:beforeLoad] Erro ao consultar permissões:", rolesErr);
    const roles = (rolesData ?? []).map((r) => r.role as AppRole);
    const destino = destinoAcessoPainel(user, roles, rolesErr);
    if (destino) throw redirect({ to: destino });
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

function usePainelDados(periodo: Periodo) {
  const { inicio, fim } = periodo;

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

  const paradas = useQuery({
    queryKey: ["paradas-painel", rotaIdsKey],
    enabled: !!rotas.data,
    refetchInterval: 30_000,
    queryFn: async () => {
      if (rotaIds.length === 0) return [];
      return await buscarParadasPorRotas(supabase, rotaIds);
    },
  });

  const veiculos = useQuery({
    queryKey: ["veiculos-painel"],
    refetchInterval: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("id, matricula, estado");
      if (error) throw error;
      return (data ?? []) as VeiculoPainel[];
    },
  });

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

  const recarregarTodos = () => {
    void rotas.refetch();
    void paradas.refetch();
    void veiculos.refetch();
    void perfis.refetch();
    void custos.refetch();
  };

  const estaCarregando = calcularEstaCarregandoPainel({ rotas, paradas, veiculos, perfis, custos });
  const temErro =
    rotas.isError || paradas.isError || veiculos.isError || perfis.isError || custos.isError;
  const erroMsg =
    rotas.error?.message ||
    paradas.error?.message ||
    veiculos.error?.message ||
    perfis.error?.message ||
    custos.error?.message;

  return {
    rotas,
    paradas,
    veiculos,
    perfis,
    custos,
    recarregarTodos,
    estaCarregando,
    temErro,
    erroMsg,
  };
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

  const {
    rotas,
    paradas,
    veiculos,
    perfis,
    custos,
    recarregarTodos,
    estaCarregando,
    temErro,
    erroMsg,
  } = usePainelDados(periodo);

  const filtros = usePainelFiltros({
    estado,
    rotaId,
    estafetaId,
    veiculoId,
    busca,
    rotas: rotas.data ?? [],
    perfis: perfis.data ?? [],
    veiculos: veiculos.data ?? [],
    navigate,
  });

  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 15_000);
    return () => clearInterval(timer);
  }, []);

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
  const incidentes = useMemo(
    () => gerarIncidentesPainel(kpis.paradasFiltradas, kpis.emAtraso),
    [kpis.paradasFiltradas, kpis.emAtraso],
  );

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
      <PainelBarraFiltros
        filtrosAtivos={filtros.filtrosAtivos}
        limparFiltros={filtros.limparFiltros}
        busca={busca}
        setBusca={filtros.setBusca}
        periodo={periodo}
        setPeriodo={filtros.setPeriodo}
        estado={estado}
        setEstado={filtros.setEstado}
        opcoesEstado={filtros.opcoesEstado}
        rotaId={rotaId}
        setRotaId={filtros.setRotaId}
        opcoesRota={filtros.opcoesRota}
        estafetaId={estafetaId}
        setEstafetaId={filtros.setEstafetaId}
        opcoesEstafeta={filtros.opcoesEstafeta}
        veiculoId={veiculoId}
        setVeiculoId={filtros.setVeiculoId}
        opcoesVeiculo={filtros.opcoesVeiculo}
      />

      <PainelAlertaErro temErro={temErro} erroMsg={erroMsg} onRecarregar={recarregarTodos} />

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
            <ListSkeleton linhas={5} />
          </div>
        ) : (
          <>
            <PainelKpisProducao kpis={kpis} totalVeiculosFrota={(veiculos.data ?? []).length} />

            <div className="mt-4 space-y-4">
              <PainelSla kpis={kpis} />
              <PainelFinanceiro
                kpis={kpis}
                rotuloCustos={rotuloCustos}
                rotuloContextoCustos={`${kpis.totalDespesas} despesas registadas`}
              />
            </div>

            <PainelListaRotas
              rotasVisiveis={paginacaoRotas.visiveis}
              totalFiltradas={kpis.rotasFiltradas.length}
              rotuloRotas={rotuloRotas}
              rotuloSemRotas={rotuloSemRotas}
              paradasPorRota={kpis.paradasPorRota}
            >
              {kpis.rotasFiltradas.length > 0 ? <Paginacao estado={paginacaoRotas} /> : null}
            </PainelListaRotas>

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
