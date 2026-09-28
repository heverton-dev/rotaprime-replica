import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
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
  type FiltroAtivo,
  type Periodo,
} from "@/shared";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileDown, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { euro, minutosEntre, ROUTE_ESTADOS, SLA_PARADA_MIN, STOP_ESTADOS } from "@/lib/domain";
import { IncidentesTicker, type IncidenteOperacional } from "@/components/dashboard/IncidentesTicker";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Painel de controlo — Prime Router" },
      {
        name: "description",
        content: "Indicadores operacionais, financeiros e alertas de SLA do dia.",
      },
      { property: "og:title", content: "Painel de controlo — Prime Router" },
      { property: "og:description", content: "Indicadores operacionais e alertas de SLA do dia." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { isGestor, roles } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (roles.length > 0 && !isGestor) void navigate({ to: "/app", replace: true });
  }, [roles, isGestor, navigate]);

  const periodoInicial = (): Periodo => {
    const hoje = hojeISO();
    return { inicio: hoje, fim: hoje };
  };
  const [periodo, setPeriodo] = useState<Periodo>(periodoInicial);
  const { inicio, fim } = periodo;
  const [estado, setEstado] = useState("todos");
  const [rotaId, setRotaId] = useState("todas");
  const [aExportar, setAExportar] = useState(false);

  const rotas = useQuery({
    queryKey: ["rotas-painel", inicio, fim],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada, estafeta_id, vehicle_id")
        .gte("data", inicio)
        .lte("data", fim)
        .order("nome");
      if (error) throw error;
      return data;
    },
  });

  const paradas = useQuery({
    queryKey: ["paradas-hoje", rotas.data?.map((r) => r.id).join(",")],
    enabled: !!rotas.data,
    queryFn: async () => {
      const ids = (rotas.data ?? []).map((r) => r.id);
      if (ids.length === 0) return [];
      const { data, error } = await supabase
        .from("stops")
        .select(
          "id, route_id, ordem, cliente, morada, estado, lat, lng, iniciada_em, concluida_em, tipo",
        )
        .in("route_id", ids)
        .order("ordem");
      if (error) throw error;
      return data;
    },
  });

  const veiculos = useQuery({
    queryKey: ["veiculos"],
    queryFn: async () => {
      const { data, error } = await supabase.from("vehicles").select("id, matricula, estado");
      if (error) throw error;
      return data;
    },
  });

  const custos = useQuery({
    queryKey: ["custos-painel", inicio, fim],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select("valor")
        .gte("data", inicio)
        .lte("data", fim);
      if (error) throw error;
      return data;
    },
  });

  const rotasFiltradas = useMemo(
    () =>
      (rotas.data ?? []).filter(
        (r) =>
          (rotaId === "todas" || r.id === rotaId) && (estado === "todos" || r.estado === estado),
      ),
    [rotas.data, rotaId, estado],
  );
  const idsFiltrados = new Set(rotasFiltradas.map((r) => r.id));
  const lista = (paradas.data ?? []).filter((s) => idsFiltrados.has(s.route_id));
  const concluidas = lista.filter((s) => s.estado === "concluida").length;
  const insucessos = lista.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
  const emAtraso = lista.filter(
    (s) =>
      s.estado === "em_curso" &&
      (minutosEntre(s.iniciada_em, s.concluida_em) ?? 0) > SLA_PARADA_MIN,
  );
  const totalCustos = (custos.data ?? []).reduce((t, c) => t + Number(c.valor), 0);
  const proventos = rotasFiltradas.reduce((t, r) => {
    const n = lista.filter((s) => s.route_id === r.id && s.estado === "concluida").length;
    return t + n * Number(r.valor_por_parada);
  }, 0);
  const pendentes = lista.filter((s) => s.estado === "pendente").length;
  const taxaConclusao = lista.length ? Math.round((concluidas / lista.length) * 100) : 0;
  const permanencias = lista
    .map((s) => minutosEntre(s.iniciada_em, s.concluida_em))
    .filter((m): m is number => m != null && m > 0);
  const permanenciaMedia = permanencias.length
    ? Math.round(permanencias.reduce((total, minutos) => total + minutos, 0) / permanencias.length)
    : 0;
  const slaCumprido = permanencias.length
    ? Math.round(
        (permanencias.filter((m) => m <= SLA_PARADA_MIN).length / permanencias.length) * 100,
      )
    : 100;

  const percentagem = (parte: number, total: number) =>
    total ? Math.round((parte / total) * 100) : 0;
  const carrinhasAtivas = (veiculos.data ?? []).filter((v) => v.estado === "ativa").length;

  const incidentes: IncidenteOperacional[] = useMemo(() => {
    const itens: IncidenteOperacional[] = [];
    for (const s of lista) {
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
        detalhe: `${minutosEntre(s.iniciada_em, s.concluida_em)} min no local (limite ${SLA_PARADA_MIN} min)`,
        horaIso: s.iniciada_em,
        rotaId: s.route_id,
        paradaId: s.id,
      });
    }
    return itens;
  }, [lista, emAtraso]);

  const opcoesEstado = [
    { valor: "todos", label: "Todos" },
    ...Object.entries(ROUTE_ESTADOS).map(([valor, item]) => ({ valor, label: item.label })),
  ];
  const opcoesRota = [
    { valor: "todas", label: "Todas" },
    ...(rotas.data ?? []).map((r) => ({ valor: r.id, label: r.nome })),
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

  const limparFiltros = () => {
    setEstado("todos");
    setRotaId("todas");
    setPeriodo(periodoInicial());
  };

  const exportarPdf = async () => {
    setAExportar(true);
    try {
      await exportarRelatorioPdf({
        titulo: "Painel de Controlo — Indicadores Operacionais e Financeiros",
        subtitulo: `Período selecionado: ${inicio} a ${fim}`,
        departamento: "Direção de Operações & Gestão DSP",
        kpis: [
          { label: "Rotas Filtradas", valor: rotasFiltradas.length },
          { label: "Total Paradas", valor: lista.length },
          { label: "Concluídas", valor: concluidas },
          { label: "Taxa Conclusão", valor: `${taxaConclusao}%` },
          { label: "Resultado Líquido", valor: euro(proventos - totalCustos) },
        ],
        colunas: ["Rota", "Data", "Estado", "Concluídas", "Total Paradas"],
        linhas: rotasFiltradas.map((r) => {
          const paradasRota = lista.filter((s) => s.route_id === r.id);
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
    } finally {
      setAExportar(false);
    }
  };

  return (
    <AdminShell
      titulo="Painel de controlo"
      descricao="Indicadores operacionais, financeiros e de serviço por período."
      acoes={
        <div className="flex items-center gap-2">
          <BotaoExportarPdf onExportar={exportarPdf} />
          <Button asChild size="sm">
            <Link to="/rotas">
              <Plus className="mr-1.5 size-4" />
              Nova rota
            </Link>
          </Button>
        </div>
      }
    >
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <PeriodoFiltro valor={periodo} onChange={setPeriodo} idPrefixo="painel" />
        <FiltroSelect rotulo="Estado" valor={estado} onChange={setEstado} opcoes={opcoesEstado} />
        <FiltroSelect rotulo="Rota" valor={rotaId} onChange={setRotaId} opcoes={opcoesRota} />
      </FilterBar>

      <div id="relatorio-painel">
        <div className="mb-4 hidden print:block">
          <h2 className="text-xl font-bold">Prime Router — Relatório operacional</h2>
          <p className="text-sm text-muted-foreground">
            Período de {inicio} a {fim}
          </p>
        </div>

        <div className="mb-4">
          <IncidentesTicker incidentes={incidentes} />
        </div>

        <KpiStrip
          ariaLabel="Indicadores de produção"
          itens={[
            { label: "Rotas", valor: String(rotasFiltradas.length) },
            { label: "Paradas", valor: String(lista.length) },
            { label: "Concluídas", valor: String(concluidas) },
            {
              label: "Taxa de conclusão",
              valor: `${taxaConclusao}%`,
              contexto: `${concluidas} de ${lista.length} paradas`,
              tone: lista.length ? "success" : "muted",
            },
            {
              label: "Insucessos / reversa",
              valor: String(insucessos),
              contexto: `${percentagem(insucessos, lista.length)}% das paradas`,
              tone: insucessos ? "destructive" : "muted",
            },
            {
              label: "Carrinhas ativas",
              valor: String(carrinhasAtivas),
              contexto: `de ${(veiculos.data ?? []).length} na frota`,
            },
          ]}
        />

        <KpiStrip
          className="mt-4"
          ariaLabel="Indicadores de serviço"
          itens={[
            {
              label: "Pendentes",
              valor: String(pendentes),
              contexto: `${percentagem(pendentes, lista.length)}% das paradas`,
            },
            {
              label: "SLA cumprido",
              valor: `${slaCumprido}%`,
              contexto: `Meta de ${SLA_PARADA_MIN} min por parada`,
              tone: slaCumprido >= 90 ? "success" : "destructive",
            },
            {
              label: "Permanência média",
              valor: `${permanenciaMedia} min`,
              contexto: `${permanencias.length} paradas com tempo registado`,
            },
            {
              label: "Alertas SLA",
              valor: String(emAtraso.length),
              contexto: emAtraso.length ? `Acima de ${SLA_PARADA_MIN} min` : "Sem alertas",
              tone: emAtraso.length ? "destructive" : "success",
            },
          ]}
        />

        <div className="mt-4">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Financeiro do período</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <DataRow label="Proventos por parada atendida" valor={euro(proventos)} />
                <DataRow label="Custos operacionais do mês" valor={euro(totalCustos)} />
                <DataRow
                  label="Resultado"
                  valor={euro(proventos - totalCustos)}
                  tone={proventos - totalCustos >= 0 ? "success" : "destructive"}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Alertas de SLA</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {emAtraso.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nenhuma parada acima de {SLA_PARADA_MIN} minutos de permanência.
                  </p>
                ) : (
                  emAtraso.map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate">
                        #{s.ordem} {s.cliente}
                      </span>
                      <StatusBadge
                        tone="warning"
                        label={`${minutosEntre(s.iniciada_em, s.concluida_em)} min`}
                      />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Rotas de hoje</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {rotasFiltradas.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Ainda não há rotas para hoje.{" "}
                <Link to="/rotas" className="font-semibold text-primary-text">
                  Criar rota
                </Link>
              </p>
            ) : (
              rotasFiltradas.map((r) => {
                const total = lista.filter((s) => s.route_id === r.id).length;
                const feitas = lista.filter(
                  (s) => s.route_id === r.id && s.estado === "concluida",
                ).length;
                const e = ROUTE_ESTADOS[r.estado as keyof typeof ROUTE_ESTADOS];
                return (
                  <Link
                    key={r.id}
                    to="/rotas/$id"
                    params={{ id: r.id }}
                    className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-3 transition-colors hover:bg-accent"
                  >
                    <span className="min-w-0 truncate text-sm font-semibold">{r.nome}</span>
                    <span className="flex shrink-0 items-center gap-3 text-sm">
                      <span className="numeric-data">
                        {feitas}/{total}
                      </span>
                      <StatusBadge label={e?.label ?? r.estado} tone={e?.tone ?? "muted"} />
                    </span>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>

        <p className="mt-4 text-xs text-muted-foreground">
          Estados das paradas:{" "}
          {Object.values(STOP_ESTADOS)
            .map((s) => s.label)
            .join(" · ")}
        </p>
      </div>
    </AdminShell>
  );
}
