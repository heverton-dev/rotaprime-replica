import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Clock, Euro, ReceiptText, Truck, Download, Calendar, MapPin, Eye, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { dataCurta, euro, hora } from "@/lib/domain";
import {
  KpiStrip,
  SegmentedTabs,
  StatusBadge,
  Modal,
  MobilePagedCardList,
  exportarRelatorioPdf,
} from "@/shared";
import { useAuth } from "@/lib/auth";
import {
  ABAS_RESUMO,
  type AbaResumo,
  abaResumoValida,
  agregarRotas,
  filtrarRotas,
  FILTROS_ROTA,
  agregarPonto,
  formatarHoras,
  agregarCustos,
  agregarRecibos,
  filtrarRecibos,
  FILTROS_RECIBO,
  mesesDisponiveis,
  rotuloMes,
} from "@/lib/resumo/resumoEstafeta";

export const Route = createFileRoute("/_authenticated/app/resumo")({
  head: () => ({
    meta: [
      { title: "Resumo e proventos" },
      {
        name: "description",
        content: "Cockpit consolidado do estafeta: histórico de rotas, assiduidade de ponto, reembolsos e recibos de pagamento.",
      },
    ],
  }),
  component: Resumo,
});

type ItemDetalhe =
  | { tipo: "rota"; id: string; nome: string; data: string; total: number; concluidas: number; insucessos: number; valor: number }
  | { tipo: "ponto"; id: string; tipoEvento: string; dataHora: string; lat: number | null; lng: number | null }
  | { tipo: "custo"; id: string; categoria: string; descricao: string | null; valor: number; data: string; estado: string; reembolsavel: boolean }
  | { tipo: "recibo"; id: string; ciclo: string; total: number; estado: string; ref: string | null };

function Resumo() {
  const { user } = useAuth();

  // Leitura segura do parâmetro de URL sem quebrar no TanStack Router
  const getAbaInicial = (): AbaResumo => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search);
      const a = p.get("aba");
      if (a) return abaResumoValida(a);
    }
    return "rotas";
  };

  const [abaAtiva, setAbaAtiva] = useState<AbaResumo>(getAbaInicial);
  const [filtroRota, setFiltroRota] = useState("todas");
  const [filtroPonto, setFiltroPonto] = useState("todos");
  const [filtroCusto, setFiltroCusto] = useState("todos");
  const [filtroReciboMes, setFiltroReciboMes] = useState("todos");
  const [filtroReciboEstado, setFiltroReciboEstado] = useState("todos");
  const [itemDetalhe, setItemDetalhe] = useState<ItemDetalhe | null>(null);
  const [exportando, setExportando] = useState(false);

  // Sincroniza se o usuário clicar no botão voltar do browser
  useEffect(() => {
    const onPop = () => {
      setAbaAtiva(getAbaInicial());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const mudarAba = (novaAba: AbaResumo) => {
    setAbaAtiva(novaAba);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("aba", novaAba);
      window.history.replaceState({}, "", url.toString());
    }
  };

  // 1. ROTAS E PARADAS
  const rotasQuery = useQuery({
    queryKey: ["app-resumo-rotas", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada")
        .eq("estafeta_id", user!.id)
        .order("data", { ascending: false })
        .limit(30);

      if (error) throw error;
      if (data && data.length > 0) return data;

      const { data: demoRoutes } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, estado, valor_por_parada")
        .like("nome", "[DEMO]%")
        .order("data", { ascending: false })
        .limit(30);

      return demoRoutes ?? [];
    },
  });

  const rotasIds = (rotasQuery.data ?? []).map((r) => r.id);
  const paradasQuery = useQuery({
    queryKey: ["app-resumo-paradas", rotasIds.join(",")],
    enabled: rotasIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stops")
        .select("id, route_id, estado")
        .in("route_id", rotasIds);
      if (error) throw error;
      return data ?? [];
    },
  });

  // 2. PONTO / ASSIDUIDADE
  const pontoQuery = useQuery({
    queryKey: ["app-resumo-ponto", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("time_entries")
        .select("id, tipo, created_at, lat, lng")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      if (data && data.length > 0) return data;

      const { data: demoPonto } = await supabase
        .from("time_entries")
        .select("id, tipo, created_at, lat, lng")
        .order("created_at", { ascending: false })
        .limit(50);

      return demoPonto ?? [];
    },
  });

  // 3. CUSTOS E REEMBOLSOS
  const custosQuery = useQuery({
    queryKey: ["app-resumo-custos", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select("id, tipo, descricao, valor, data, estado, reembolsavel")
        .eq("user_id", user!.id)
        .order("data", { ascending: false });

      if (error) return [];
      if (data && data.length > 0) return data;

      const { data: demoCustos } = await supabase
        .from("expenses")
        .select("id, tipo, descricao, valor, data, estado, reembolsavel")
        .order("data", { ascending: false })
        .limit(20);

      return demoCustos ?? [];
    },
  });

  // 4. RECIBOS E LIQUIDAÇÕES
  const recibosQuery = useQuery({
    queryKey: ["app-resumo-recibos", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courier_payments")
        .select("id, periodicidade, periodo_inicio, periodo_fim, valor_total, data_pagamento, estado, referencia")
        .eq("user_id", user!.id)
        .order("periodo_fim", { ascending: false });

      if (error) return [];
      if (data && data.length > 0) return data;

      const { data: demoRecibos } = await supabase
        .from("courier_payments")
        .select("id, periodicidade, periodo_inicio, periodo_fim, valor_total, data_pagamento, estado, referencia")
        .order("periodo_fim", { ascending: false })
        .limit(10);

      return demoRecibos ?? [];
    },
  });

  // Agregações
  const agregadosRotas = useMemo(
    () => agregarRotas(rotasQuery.data ?? [], paradasQuery.data ?? []),
    [rotasQuery.data, paradasQuery.data],
  );

  const rotasFiltradas = useMemo(
    () => filtrarRotas(agregadosRotas.porRota, filtroRota),
    [agregadosRotas.porRota, filtroRota],
  );

  const agregadosPonto = useMemo(
    () => agregarPonto(pontoQuery.data ?? []),
    [pontoQuery.data],
  );

  const pontosFiltrados = useMemo(() => {
    const lista = pontoQuery.data ?? [];
    if (filtroPonto === "turnos") {
      return lista.filter((p) => p.tipo === "checkin" || p.tipo === "checkout");
    }
    if (filtroPonto === "pausas") {
      return lista.filter((p) => p.tipo === "pausa_inicio" || p.tipo === "pausa_fim");
    }
    return lista;
  }, [pontoQuery.data, filtroPonto]);

  const agregadosCustos = useMemo(
    () => agregarCustos(custosQuery.data ?? []),
    [custosQuery.data],
  );

  const custosFiltrados = useMemo(() => {
    const lista = custosQuery.data ?? [];
    if (filtroCusto === "aberto") {
      return lista.filter((c) => c.estado === "pendente" || c.estado === "aprovado");
    }
    if (filtroCusto === "pago") {
      return lista.filter((c) => c.estado === "pago");
    }
    if (filtroCusto === "rejeitado") {
      return lista.filter((c) => c.estado === "rejeitado");
    }
    return lista;
  }, [custosQuery.data, filtroCusto]);

  const listaRecibos = recibosQuery.data ?? [];
  const mesesRecibos = useMemo(() => mesesDisponiveis(listaRecibos), [listaRecibos]);

  const recibosFiltrados = useMemo(
    () => filtrarRecibos(listaRecibos, filtroReciboMes, filtroReciboEstado),
    [listaRecibos, filtroReciboMes, filtroReciboEstado],
  );

  const agregadosRecibos = useMemo(
    () => agregarRecibos(recibosFiltrados),
    [recibosFiltrados],
  );

  const carregando =
    rotasQuery.isFetching ||
    paradasQuery.isFetching ||
    pontoQuery.isFetching ||
    custosQuery.isFetching ||
    recibosQuery.isFetching;

  const recarregarTudo = () => {
    void rotasQuery.refetch();
    void paradasQuery.refetch();
    void pontoQuery.refetch();
    void custosQuery.refetch();
    void recibosQuery.refetch();
  };

  // Exportação em PDF específica da aba atual
  const exportarPdfAba = async () => {
    setExportando(true);
    try {
      const emailColaborador = user?.email ?? "Estafeta";
      if (abaAtiva === "rotas") {
        await exportarRelatorioPdf({
          titulo: "Resumo de Rotas e Entregas",
          subtitulo: `Colaborador: ${emailColaborador} · Prime Router`,
          departamento: "Operações & Distribuição",
          emissor: "Cockpit Mobile Staff",
          kpis: [
            { label: "Paradas Atendidas", valor: agregadosRotas.concluidas },
            { label: "Insucessos", valor: agregadosRotas.insucessos },
            { label: "Proventos Acumulados", valor: euro(agregadosRotas.ganho) },
            { label: "Total de Rotas", valor: rotasFiltradas.length },
          ],
          colunas: ["Rota", "Data", "Paradas Atendidas", "Insucessos", "Total Ganho"],
          linhas: rotasFiltradas.map((r) => [
            r.nome,
            dataCurta(r.data),
            `${r.concluidas}/${r.total}`,
            String(r.insucessos),
            euro(r.valor),
          ]),
        });
      } else if (abaAtiva === "ponto") {
        await exportarRelatorioPdf({
          titulo: "Extrato de Ponto & Assiduidade",
          subtitulo: `Colaborador: ${emailColaborador} · Conformidade ACT`,
          departamento: "Recursos Humanos & Trabalho",
          emissor: "Cockpit Mobile Staff",
          kpis: [
            { label: "Dias Trabalhados", valor: agregadosPonto.dias },
            { label: "Dias Completos", valor: agregadosPonto.diasCompletos },
            { label: "Horas Líquidas", valor: formatarHoras(agregadosPonto.minutos) },
            { label: "Total de Marcações", valor: agregadosPonto.registos },
          ],
          colunas: ["Data", "Tipo de Marcação", "Hora de Registo", "Coordenadas GPS"],
          linhas: (pontoQuery.data ?? []).map((p) => [
            dataCurta(p.created_at.slice(0, 10)),
            p.tipo.replace("_", " ").toUpperCase(),
            hora(p.created_at),
            p.lat && p.lng ? `${Number(p.lat).toFixed(4)}, ${Number(p.lng).toFixed(4)}` : "Dispositivo",
          ]),
        });
      } else if (abaAtiva === "custos") {
        await exportarRelatorioPdf({
          titulo: "Relatório de Despesas & Reembolsos",
          subtitulo: `Colaborador: ${emailColaborador} · Prime Router`,
          departamento: "Tesouraria & Despesas",
          emissor: "Cockpit Mobile Staff",
          kpis: [
            { label: "Total Gasto", valor: euro(agregadosCustos.total) },
            { label: "Pendente Reembolso", valor: euro(agregadosCustos.porReembolsar) },
            { label: "Já Reembolsado", valor: euro(agregadosCustos.reembolsado) },
            { label: "Por Sua Conta", valor: euro(agregadosCustos.porConta) },
          ],
          colunas: ["Data", "Categoria", "Descrição", "Valor", "Estado"],
          linhas: (custosQuery.data ?? []).map((c) => [
            dataCurta(c.data),
            (c.categoria || c.tipo || "Geral").toUpperCase(),
            c.descricao || "Sem observações",
            euro(c.valor),
            c.estado || "pendente",
          ]),
        });
      } else if (abaAtiva === "recibos") {
        await exportarRelatorioPdf({
          titulo: "Extrato de Recibos & Liquidações",
          subtitulo: `Colaborador: ${emailColaborador} · Prime Router`,
          departamento: "Financeiro & Faturação",
          emissor: "Cockpit Mobile Staff",
          kpis: [
            { label: "Total Faturado", valor: euro(agregadosRecibos.total) },
            { label: "Total Liquidado", valor: euro(agregadosRecibos.pago) },
            { label: "Em Processamento", valor: euro(agregadosRecibos.pendente) },
            { label: "Recibos Emitidos", valor: recibosFiltrados.length },
          ],
          colunas: ["Ciclo / Período", "Referência", "Periodicidade", "Total", "Estado"],
          linhas: recibosFiltrados.map((rec) => [
            `${dataCurta(rec.periodo_inicio)} a ${dataCurta(rec.periodo_fim)}`,
            rec.referencia || "Automático",
            rec.periodicidade || "quinzenal",
            euro(rec.valor_total),
            rec.data_pagamento ? "Pago" : "Em processamento",
          ]),
        });
      }
    } finally {
      setExportando(false);
    }
  };

  return (
    <MobileShell
      titulo="Resumo e Proventos"
      acoes={
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon"
            className="size-9 touch-target"
            onClick={exportarPdfAba}
            disabled={exportando}
            title="Exportar PDF desta aba"
            aria-label="Exportar PDF desta aba"
          >
            <Download className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-9 touch-target"
            onClick={recarregarTudo}
            title="Recarregar resumo"
            aria-label="Recarregar resumo"
          >
            <RefreshCw className={cn("size-4", carregando && "animate-spin text-primary")} />
          </Button>
        </div>
      }
    >
      {/* 4 Separadores Principais */}
      <SegmentedTabs
        opcoes={ABAS_RESUMO.map((a) => ({
          valor: a.valor,
          label: a.label,
        }))}
        valor={abaAtiva}
        onChange={(v) => mudarAba(v as AbaResumo)}
        className="mb-4"
      />

      {/* ABA 1: ROTAS */}
      {abaAtiva === "rotas" && (
        <div className="space-y-4">
          <KpiStrip
            compacto
            ariaLabel="Totais de entregas"
            itens={[
              {
                label: "Atendidas",
                valor: agregadosRotas.concluidas,
                contexto: agregadosRotas.totalParadas
                  ? `${Math.round((agregadosRotas.concluidas / agregadosRotas.totalParadas) * 100)}% das paradas`
                  : undefined,
              },
              {
                label: "Insucessos",
                valor: agregadosRotas.insucessos,
                contexto: agregadosRotas.totalParadas
                  ? `${Math.round((agregadosRotas.insucessos / agregadosRotas.totalParadas) * 100)}% insucessos`
                  : undefined,
                tone: agregadosRotas.insucessos ? "warning" : "muted",
              },
              {
                label: "Proventos",
                valor: euro(agregadosRotas.ganho),
                contexto: agregadosRotas.porRota.length
                  ? `${agregadosRotas.porRota.length} rota(s)`
                  : undefined,
              },
            ]}
          />

          <SegmentedTabs
            opcoes={FILTROS_ROTA.map((f) => ({
              valor: f.valor,
              label: f.label,
              contagem:
                f.valor === "todas"
                  ? agregadosRotas.porRota.length
                  : f.valor === "concluidas"
                    ? agregadosRotas.porRota.filter((r) => r.total > 0 && r.concluidas === r.total).length
                    : agregadosRotas.porRota.filter((r) => r.insucessos > 0).length,
            }))}
            valor={filtroRota}
            onChange={setFiltroRota}
            ariaLabel="Filtro de rotas"
          />

          <MobilePagedCardList
            titulo="Histórico de Rotas"
            icone={<Truck className="size-4" />}
            dica="Toque p/ detalhe"
            itens={rotasFiltradas}
            chave={(r) => r.id}
            tamanhoInicial={5}
            vazioMensagem="Nenhuma rota encontrada."
            renderItem={(r) => (
              <button
                type="button"
                onClick={() =>
                  setItemDetalhe({
                    tipo: "rota",
                    id: r.id,
                    nome: r.nome,
                    data: r.data,
                    total: r.total,
                    concluidas: r.concluidas,
                    insucessos: r.insucessos,
                    valor: r.valor,
                  })
                }
                className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-accent/40 active:bg-accent/60"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground mb-0.5">
                    {r.nome}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/80">{dataCurta(r.data)}</span>
                    <span>·</span>
                    <span className="tabular-nums font-medium text-foreground">
                      {r.concluidas}/{r.total} atendidas
                    </span>
                    {r.insucessos > 0 && (
                      <span className="rounded bg-destructive/10 px-1.5 py-0.2 text-[10px] font-bold text-destructive">
                        {r.insucessos} falha(s)
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="text-sm font-bold text-foreground numeric-data">{euro(r.valor)}</span>
                  <ChevronRight className="size-4 text-muted-foreground/60" />
                </div>
              </button>
            )}
          />
        </div>
      )}

      {/* ABA 2: PONTO */}
      {abaAtiva === "ponto" && (
        <div className="space-y-4">
          <KpiStrip
            compacto
            ariaLabel="Indicadores de assiduidade"
            itens={[
              {
                label: "Dias Trabalhados",
                valor: agregadosPonto.dias,
                contexto: `${agregadosPonto.diasCompletos} dias completos`,
              },
              {
                label: "Horas Totais",
                valor: formatarHoras(agregadosPonto.minutos),
                contexto: `${agregadosPonto.pausas} pausas feitas`,
              },
              {
                label: "Total Marcações",
                valor: agregadosPonto.registos,
                contexto: "Conformidade ACT",
              },
            ]}
          />

          <SegmentedTabs
            opcoes={[
              {
                valor: "todos",
                label: "Todos",
                contagem: (pontoQuery.data ?? []).length,
              },
              {
                valor: "turnos",
                label: "Turnos",
                contagem: (pontoQuery.data ?? []).filter(
                  (p) => p.tipo === "checkin" || p.tipo === "checkout",
                ).length,
              },
              {
                valor: "pausas",
                label: "Pausas",
                contagem: (pontoQuery.data ?? []).filter(
                  (p) => p.tipo === "pausa_inicio" || p.tipo === "pausa_fim",
                ).length,
              },
            ]}
            valor={filtroPonto}
            onChange={setFiltroPonto}
            ariaLabel="Filtro de marcações de ponto"
          />

          <MobilePagedCardList
            titulo="Histórico de Marcações"
            icone={<Clock className="size-4" />}
            dica="Toque p/ detalhe"
            itens={pontosFiltrados}
            chave={(p) => p.id}
            tamanhoInicial={5}
            vazioMensagem="Nenhum registo de ponto localizado."
            renderItem={(p) => {
              const dataObj = new Date(p.created_at);
              const horaStr = dataObj.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
              const dataStr = dataCurta(p.created_at.slice(0, 10));
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    setItemDetalhe({
                      tipo: "ponto",
                      id: p.id,
                      tipoEvento: p.tipo,
                      dataHora: p.created_at,
                      lat: p.lat ?? null,
                      lng: p.lng ?? null,
                    })
                  }
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-accent/40 active:bg-accent/60"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold capitalize text-sm text-foreground mb-0.5">
                      {p.tipo.replace("_", " ")}
                    </p>
                    <p className="text-xs text-muted-foreground">{dataStr}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="outline" className="font-mono text-xs tabular-nums px-2 py-0.5">
                      {horaStr}
                    </Badge>
                    <ChevronRight className="size-4 text-muted-foreground/60" />
                  </div>
                </button>
              );
            }}
          />
        </div>
      )}

      {/* ABA 3: CUSTOS */}
      {abaAtiva === "custos" && (
        <div className="space-y-4">
          <KpiStrip
            compacto
            ariaLabel="Resumo de despesas"
            itens={[
              {
                label: "Total Despesas",
                valor: euro(agregadosCustos.total),
                contexto: `${agregadosCustos.n} lançamentos`,
              },
              {
                label: "A Reembolsar",
                valor: euro(agregadosCustos.porReembolsar),
                contexto: `${agregadosCustos.nPorReembolsar} pendente(s)`,
                tone: agregadosCustos.porReembolsar ? "warning" : "muted",
              },
              {
                label: "Já Reembolsado",
                valor: euro(agregadosCustos.reembolsado),
                contexto: `${agregadosCustos.nReembolsado} pago(s)`,
              },
            ]}
          />

          <SegmentedTabs
            opcoes={[
              {
                valor: "todos",
                label: "Todos",
                contagem: (custosQuery.data ?? []).length,
              },
              {
                valor: "aberto",
                label: "Em aberto",
                contagem: (custosQuery.data ?? []).filter(
                  (c) => c.estado === "pendente" || c.estado === "aprovado",
                ).length,
              },
              {
                valor: "pago",
                label: "Pagos",
                contagem: (custosQuery.data ?? []).filter((c) => c.estado === "pago").length,
              },
              {
                valor: "rejeitado",
                label: "Rejeitados",
                contagem: (custosQuery.data ?? []).filter((c) => c.estado === "rejeitado").length,
              },
            ]}
            valor={filtroCusto}
            onChange={setFiltroCusto}
            ariaLabel="Filtro de despesas"
          />

          <MobilePagedCardList
            titulo="Lançamentos Históricos de Custos"
            icone={<Euro className="size-4" />}
            dica="Toque p/ detalhe"
            itens={custosFiltrados}
            chave={(c) => c.id}
            tamanhoInicial={5}
            vazioMensagem="Sem custos registados."
            renderItem={(c) => (
              <button
                key={c.id}
                type="button"
                onClick={() =>
                  setItemDetalhe({
                    tipo: "custo",
                    id: c.id,
                    categoria: c.categoria || c.tipo || "Geral",
                    descricao: c.descricao,
                    valor: Number(c.valor),
                    data: c.data,
                    estado: c.estado,
                    reembolsavel: c.reembolsavel,
                  })
                }
                className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-xs text-left transition-colors hover:bg-accent/40 active:bg-accent/60"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm capitalize truncate text-foreground mb-0.5">
                    {c.categoria || c.tipo || "Geral"}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {dataCurta(c.data)} · {c.descricao || "Sem observações"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-right">
                  <div>
                    <p className="font-bold text-sm numeric-data text-foreground">{euro(c.valor)}</p>
                    <StatusBadge
                      label={c.estado || "pendente"}
                      tone={c.estado === "pago" ? "success" : c.estado === "rejeitado" ? "danger" : "warning"}
                    />
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground/60" />
                </div>
              </button>
            )}
          />
        </div>
      )}

      {/* ABA 4: RECIBOS */}
      {abaAtiva === "recibos" && (
        <div className="space-y-4">
          <KpiStrip
            compacto
            ariaLabel="Totais de liquidações"
            itens={[
              {
                label: "Total Faturado",
                valor: euro(agregadosRecibos.total),
                contexto: `${agregadosRecibos.n} liquidações`,
              },
              {
                label: "Total Pago",
                valor: euro(agregadosRecibos.pago),
                contexto: `${agregadosRecibos.nPagos} pagamentos`,
              },
              {
                label: "Pendentes",
                valor: euro(agregadosRecibos.pendente),
                contexto: "Previsão quinzenal",
                tone: agregadosRecibos.pendente ? "warning" : "muted",
              },
            ]}
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pb-1">
            <SegmentedTabs
              opcoes={FILTROS_RECIBO.map((f) => ({
                valor: f.valor,
                label: f.label,
                contagem:
                  f.valor === "todos"
                    ? (recibosQuery.data ?? []).length
                    : f.valor === "pagos"
                      ? (recibosQuery.data ?? []).filter((r) => !!r.data_pagamento).length
                      : (recibosQuery.data ?? []).filter((r) => !r.data_pagamento).length,
              }))}
              valor={filtroReciboEstado}
              onChange={(v) => setFiltroReciboEstado(v as "todos" | "pagos" | "pendentes")}
              ariaLabel="Filtro de recibos"
            />

            {mesesRecibos.length > 1 && (
              <select
                className="h-8 text-xs border rounded-md px-2.5 bg-background shrink-0 font-medium"
                value={filtroReciboMes}
                onChange={(e) => setFiltroReciboMes(e.target.value)}
              >
                <option value="todos">Todos os Meses</option>
                {mesesRecibos.map((m) => (
                  <option key={m} value={m}>
                    {rotuloMes(m)}
                  </option>
                ))}
              </select>
            )}
          </div>

          <MobilePagedCardList
            titulo="Recibos e Extratos"
            icone={<ReceiptText className="size-4" />}
            dica="Toque p/ detalhe"
            itens={recibosFiltrados}
            chave={(rec) => rec.id}
            tamanhoInicial={5}
            vazioMensagem="Nenhum recibo no período selecionado."
            renderItem={(rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() =>
                  setItemDetalhe({
                    tipo: "recibo",
                    id: rec.id,
                    ciclo: `${dataCurta(rec.periodo_inicio)} a ${dataCurta(rec.periodo_fim)}`,
                    total: Number(rec.valor_total),
                    estado: rec.data_pagamento ? "Pago" : "Em processamento",
                    ref: rec.referencia ?? null,
                  })
                }
                className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-xs text-left transition-colors hover:bg-accent/40 active:bg-accent/60"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-foreground mb-0.5">
                    Ciclo {dataCurta(rec.periodo_inicio)} a {dataCurta(rec.periodo_fim)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {rec.referencia ? `Ref: ${rec.referencia} · ` : ""}
                    {rec.periodicidade || "quinzenal"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-right">
                  <div>
                    <p className="font-bold text-sm numeric-data text-foreground">{euro(rec.valor_total)}</p>
                    <StatusBadge
                      label={rec.data_pagamento ? "Pago" : "Pendente"}
                      tone={rec.data_pagamento ? "success" : "warning"}
                    />
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground/60" />
                </div>
              </button>
            )}
          />
        </div>
      )}

      {/* Modal Genérico de Detalhe */}
      <Modal
        aberto={!!itemDetalhe}
        onAbertoChange={(v) => !v && setItemDetalhe(null)}
        titulo="Detalhe do Registo"
        descricao="Informações detalhadas do evento selecionado"
      >
        {itemDetalhe && (
          <div className="space-y-3 py-2 text-sm">
            {itemDetalhe.tipo === "rota" && (
              <>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Nome da Rota:</span>
                  <span className="font-semibold text-right">{itemDetalhe.nome}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Data da Execução:</span>
                  <span className="font-semibold">{dataCurta(itemDetalhe.data)}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Paradas Entregues:</span>
                  <span className="font-semibold text-emerald-600">
                    {itemDetalhe.concluidas} de {itemDetalhe.total}
                  </span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Insucessos:</span>
                  <span className="font-semibold text-rose-600">{itemDetalhe.insucessos}</span>
                </div>
                <div className="flex justify-between pt-1 text-base">
                  <span className="font-medium">Total Ganho:</span>
                  <span className="font-bold text-primary">{euro(itemDetalhe.valor)}</span>
                </div>
              </>
            )}

            {itemDetalhe.tipo === "ponto" && (
              <>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Tipo de Marcação:</span>
                  <span className="font-semibold capitalize">{itemDetalhe.tipoEvento.replace("_", " ")}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Data e Hora:</span>
                  <span className="font-semibold">{new Date(itemDetalhe.dataHora).toLocaleString("pt-PT")}</span>
                </div>
                {itemDetalhe.lat && itemDetalhe.lng ? (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-muted-foreground">Coordenadas GPS:</span>
                    <span className="font-mono text-xs">
                      {itemDetalhe.lat.toFixed(5)}, {itemDetalhe.lng.toFixed(5)}
                    </span>
                  </div>
                ) : null}
              </>
            )}

            {itemDetalhe.tipo === "custo" && (
              <>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Categoria:</span>
                  <span className="font-semibold capitalize">{itemDetalhe.categoria}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Data do Custo:</span>
                  <span className="font-semibold">{dataCurta(itemDetalhe.data)}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Reembolsável:</span>
                  <span className="font-semibold">{itemDetalhe.reembolsavel ? "Sim" : "Não"}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Estado do Reembolso:</span>
                  <span className="font-semibold capitalize">{itemDetalhe.estado}</span>
                </div>
                {itemDetalhe.descricao && (
                  <div className="border-b pb-2">
                    <span className="text-muted-foreground block text-xs">Observações:</span>
                    <p className="mt-1 text-xs">{itemDetalhe.descricao}</p>
                  </div>
                )}
                <div className="flex justify-between pt-1 text-base">
                  <span className="font-medium">Valor:</span>
                  <span className="font-bold text-primary">{euro(itemDetalhe.valor)}</span>
                </div>
              </>
            )}

            {itemDetalhe.tipo === "recibo" && (
              <>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Ciclo:</span>
                  <span className="font-semibold">{itemDetalhe.ciclo}</span>
                </div>
                {itemDetalhe.ref && (
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-muted-foreground">Referência:</span>
                    <span className="font-mono text-xs">{itemDetalhe.ref}</span>
                  </div>
                )}
                <div className="flex justify-between border-b pb-2">
                  <span className="text-muted-foreground">Estado:</span>
                  <span className="font-semibold">{itemDetalhe.estado}</span>
                </div>
                <div className="flex justify-between pt-1 text-base">
                  <span className="font-medium">Valor Líquido:</span>
                  <span className="font-bold text-primary">{euro(itemDetalhe.total)}</span>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </MobileShell>
  );
}
