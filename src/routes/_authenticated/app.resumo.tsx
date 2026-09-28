import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Clock, Euro, ReceiptText, Truck, Download, Calendar, MapPin, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { dataCurta, euro, hora } from "@/lib/domain";
import { KpiStrip, SegmentedTabs, StatusBadge, Modal, exportarRelatorioPdf } from "@/shared";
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
      { title: "Resumo e proventos — Prime Router" },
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

  const agregadosCustos = useMemo(
    () => agregarCustos(custosQuery.data ?? []),
    [custosQuery.data],
  );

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
        options={ABAS_RESUMO as unknown as { valor: string; label: string }[]}
        value={abaAtiva}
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

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {FILTROS_ROTA.map((f) => (
              <Button
                key={f.valor}
                variant={filtroRota === f.valor ? "default" : "outline"}
                size="sm"
                className="h-8 text-xs flex-1 sm:flex-initial"
                onClick={() => setFiltroRota(f.valor)}
              >
                {f.label}
              </Button>
            ))}
          </div>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Truck className="size-4 text-primary" /> Histórico de Rotas
              </CardTitle>
              <span className="text-[11px] text-muted-foreground">Toque para ver detalhe</span>
            </CardHeader>
            <CardContent className="divide-y divide-border p-0">
              {rotasFiltradas.length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground text-center">Nenhuma rota encontrada.</p>
              ) : (
                rotasFiltradas.map((r) => (
                  <button
                    key={r.id}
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
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{r.nome}</p>
                      <p className="text-xs text-muted-foreground">
                        {dataCurta(r.data)} · {r.concluidas}/{r.total} atendidas
                        {r.insucessos ? ` · ${r.insucessos} insucesso(s)` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold numeric-data">{euro(r.valor)}</span>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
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

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Clock className="size-4 text-primary" /> Histórico de Marcações
              </CardTitle>
              <span className="text-[11px] text-muted-foreground">Toque para ver detalhe</span>
            </CardHeader>
            <CardContent className="divide-y divide-border p-0">
              {(pontoQuery.data ?? []).length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground text-center">Nenhum registo de ponto localizado.</p>
              ) : (
                (pontoQuery.data ?? []).map((p) => {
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
                      className="flex w-full items-center justify-between px-4 py-2.5 text-xs text-left transition-colors hover:bg-accent/40"
                    >
                      <div>
                        <span className="font-semibold capitalize text-sm">{p.tipo.replace("_", " ")}</span>
                        <p className="text-[11px] text-muted-foreground">{dataStr}</p>
                      </div>
                      <Badge variant="outline" className="font-mono text-xs">
                        {horaStr}
                      </Badge>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>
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

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <Euro className="size-4 text-primary" /> Lançamentos Históricos de Custos
              </CardTitle>
              <span className="text-[11px] text-muted-foreground">Toque para ver detalhe</span>
            </CardHeader>
            <CardContent className="divide-y divide-border p-0">
              {(custosQuery.data ?? []).length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground text-center">Sem custos registados.</p>
              ) : (
                (custosQuery.data ?? []).map((c) => (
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
                    className="flex w-full items-center justify-between px-4 py-3 text-xs text-left transition-colors hover:bg-accent/40"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm capitalize truncate">{c.categoria || c.tipo || "Geral"}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {dataCurta(c.data)} · {c.descricao || "Sem observações"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm numeric-data">{euro(c.valor)}</p>
                      <StatusBadge
                        label={c.estado || "pendente"}
                        tone={c.estado === "pago" ? "success" : c.estado === "rejeitado" ? "danger" : "warning"}
                      />
                    </div>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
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
                label: "Em Processamento",
                valor: euro(agregadosRecibos.pendente),
                contexto: "Previsão quinzenal",
                tone: agregadosRecibos.pendente ? "warning" : "muted",
              },
            ]}
          />

          <div className="flex gap-2 flex-wrap pb-1">
            <div className="flex gap-1 flex-1">
              {FILTROS_RECIBO.map((f) => (
                <Button
                  key={f.valor}
                  variant={filtroReciboEstado === f.valor ? "default" : "outline"}
                  size="sm"
                  className="h-8 text-xs flex-1"
                  onClick={() => setFiltroReciboEstado(f.valor)}
                >
                  {f.label}
                </Button>
              ))}
            </div>

            {mesesRecibos.length > 1 && (
              <select
                className="h-8 text-xs border rounded px-2 bg-background"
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

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-1.5">
                <ReceiptText className="size-4 text-primary" /> Recibos e Extratos Quinzenais
              </CardTitle>
              <span className="text-[11px] text-muted-foreground">Toque para ver detalhe</span>
            </CardHeader>
            <CardContent className="divide-y divide-border p-0">
              {recibosFiltrados.length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground text-center">Nenhum recibo no período selecionado.</p>
              ) : (
                recibosFiltrados.map((rec) => (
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
                    className="flex w-full items-center justify-between px-4 py-3 text-xs text-left transition-colors hover:bg-accent/40"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">
                        Ciclo {dataCurta(rec.periodo_inicio)} a {dataCurta(rec.periodo_fim)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {rec.referencia ? `Ref: ${rec.referencia} · ` : ""}
                        {rec.periodicidade || "quinzenal"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm numeric-data">{euro(rec.valor_total)}</p>
                      <StatusBadge
                        label={rec.data_pagamento ? "Pago" : "Pendente"}
                        tone={rec.data_pagamento ? "success" : "warning"}
                      />
                    </div>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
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
