import { createFileRoute } from "@tanstack/react-router";
import {
  KpiStrip,
  StatusBadge,
  FilterBar,
  SearchInput,
  FiltroSelect,
  Paginacao,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  usePaginacao,
  type FiltroAtivo,
} from "@/shared";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SLA_PARADA_MIN, dataCurta, euro, minutosEntre } from "@/lib/domain";

export const Route = createFileRoute("/_authenticated/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios e SLA — Prime Router" },
      {
        name: "description",
        content: "Produtividade por rota, taxa de insucesso, tempos de permanência e proventos.",
      },
      { property: "og:title", content: "Relatórios e SLA — Prime Router" },
      {
        property: "og:description",
        content: "Produtividade, taxa de insucesso, tempos de permanência e proventos.",
      },
    ],
  }),
  component: Relatorios,
});

function Relatorios() {
  const rotas = useQuery({
    queryKey: ["rotas-todas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivery_routes")
        .select("id, nome, data, valor_por_parada")
        .order("data", { ascending: false })
        .limit(14);
      if (error) throw error;
      return data;
    },
  });

  const paradas = useQuery({
    queryKey: ["paradas-relatorio", rotas.data?.map((r) => r.id).join(",")],
    enabled: !!rotas.data,
    queryFn: async () => {
      const ids = (rotas.data ?? []).map((r) => r.id);
      if (!ids.length) return [];
      const { data, error } = await supabase
        .from("stops")
        .select("id, route_id, estado, iniciada_em, concluida_em")
        .in("route_id", ids);
      if (error) throw error;
      return data;
    },
  });

  const lista = paradas.data ?? [];
  const totalParadas = lista.length;
  const concluidas = lista.filter((s) => s.estado === "concluida").length;
  const insucessos = lista.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
  const taxaInsucesso = totalParadas ? Math.round((insucessos / totalParadas) * 100) : 0;
  const permanencias = lista
    .map((s) => minutosEntre(s.iniciada_em, s.concluida_em))
    .filter((m): m is number => m != null && m > 0);
  const media = permanencias.length
    ? Math.round(permanencias.reduce((a, b) => a + b, 0) / permanencias.length)
    : 0;
  const foraSla = permanencias.filter((m) => m > SLA_PARADA_MIN).length;

  const grafico = (rotas.data ?? [])
    .slice()
    .reverse()
    .map((r) => {
      const dela = lista.filter((s) => s.route_id === r.id);
      return {
        nome: dataCurta(r.data),
        Concluídas: dela.filter((s) => s.estado === "concluida").length,
        Insucessos: dela.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length,
      };
    });

  const proventos = (rotas.data ?? []).reduce((t, r) => {
    const n = lista.filter((s) => s.route_id === r.id && s.estado === "concluida").length;
    return t + n * Number(r.valor_por_parada);
  }, 0);

  // Filtros e pesquisa
  const [pesquisa, setPesquisa] = useState("");
  const [filtroDesempenho, setFiltroDesempenho] = useState("todos");

  const rotasAnaliticas = (rotas.data ?? []).map((r) => {
    const dela = lista.filter((s) => s.route_id === r.id);
    const concl = dela.filter((s) => s.estado === "concluida").length;
    const insuc = dela.filter((s) => s.estado === "insucesso" || s.estado === "reversa").length;
    const tx = dela.length ? Math.round((concl / dela.length) * 100) : 0;
    return {
      ...r,
      totalParadas: dela.length,
      concluidas: concl,
      insucessos: insuc,
      taxaSucesso: tx,
      proventos: concl * Number(r.valor_por_parada || 0),
    };
  });

  const rotasFiltradas = rotasAnaliticas.filter((r) => {
    const matchTexto =
      !pesquisa.trim() || r.nome.toLowerCase().includes(pesquisa.toLowerCase().trim());
    const matchDesempenho =
      filtroDesempenho === "todos" ||
      (filtroDesempenho === "100" && r.taxaSucesso === 100) ||
      (filtroDesempenho === "com_insucessos" && r.insucessos > 0);
    return matchTexto && matchDesempenho;
  });

  const paginacao = usePaginacao(rotasFiltradas, 10);

  const filtrosAtivos: FiltroAtivo[] = [];
  if (pesquisa.trim()) {
    filtrosAtivos.push({
      id: "pesquisa",
      label: `Pesquisa: ${pesquisa}`,
      onRemover: () => setPesquisa(""),
    });
  }
  if (filtroDesempenho !== "todos") {
    filtrosAtivos.push({
      id: "desempenho",
      label: `Desempenho: ${filtroDesempenho === "100" ? "100% Concluídas" : "Com Insucessos"}`,
      onRemover: () => setFiltroDesempenho("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroDesempenho("todos");
  };

  const exportarPdf = async () => {
    await exportarRelatorioPdf({
      titulo: "Relatório de Produtividade e SLA",
      subtitulo: `Consolidação de ${rotasFiltradas.length} rotas filtradas`,
      kpis: [
        { label: "Paradas", valor: totalParadas },
        { label: "Concluídas", valor: concluidas },
        { label: "Taxa Insucesso", valor: `${taxaInsucesso}%` },
        { label: "Proventos", valor: euro(proventos) },
      ],
      colunas: ["Rota", "Data", "Paradas", "Concluídas", "Insucessos", "Taxa Sucesso", "Proventos"],
      linhas: rotasFiltradas.map((r) => [
        r.nome,
        dataCurta(r.data),
        r.totalParadas,
        r.concluidas,
        r.insucessos,
        `${r.taxaSucesso}%`,
        euro(r.proventos),
      ]),
      nomeArquivo: "relatorios-sla",
    });
  };

  return (
    <AdminShell
      titulo="Relatórios e SLA"
      descricao="Consolidação das últimas rotas, tempos de permanência e proventos por parada."
      acoes={<BotaoExportarPdf onExportar={exportarPdf} />}
    >
      {/* 1. Filtros no topo */}
      <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
        <SearchInput
          placeholder="Pesquisar rota por nome…"
          valor={pesquisa}
          onChange={setPesquisa}
          className="w-full sm:w-64"
        />
        <FiltroSelect
          rotulo="Desempenho da Rota"
          valor={filtroDesempenho}
          onChange={setFiltroDesempenho}
          opcoes={[
            { valor: "todos", label: "Todas as rotas" },
            { valor: "100", label: "100% de conclusão" },
            { valor: "com_insucessos", label: "Com insucessos / reversa" },
          ]}
        />
      </FilterBar>

      {/* 2. Cards de KPI */}
      <div className="mb-4">
        <KpiStrip
          ariaLabel="Indicadores das últimas rotas"
          itens={[
            {
              label: "Paradas no período",
              valor: String(totalParadas),
              contexto: `Em ${(rotas.data ?? []).length} rotas`,
            },
            {
              label: "Concluídas",
              valor: String(concluidas),
              contexto: `${totalParadas ? Math.round((concluidas / totalParadas) * 100) : 0}% das paradas`,
            },
            {
              label: "Taxa de insucesso",
              valor: `${taxaInsucesso}%`,
              contexto: `${insucessos} insucessos / reversa`,
              tone: insucessos ? "destructive" : "muted",
            },
            { label: "Proventos por parada", valor: euro(proventos) },
          ]}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Produtividade por dia de rota</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={grafico}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="nome" stroke="var(--color-muted-foreground)" fontSize={12} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 8,
                      color: "var(--color-card-foreground)",
                    }}
                  />
                  <Bar dataKey="Concluídas" fill="var(--color-chart-3)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Insucessos" fill="var(--color-chart-1)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Permanência nas paradas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-accent/40">
              <span className="text-muted-foreground text-sm font-medium">Média de permanência</span>
              <span className="numeric-data font-bold text-lg">{media} min</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-accent/40">
              <span className="text-muted-foreground text-sm font-medium">
                Paradas acima do SLA ({SLA_PARADA_MIN} min)
              </span>
              <StatusBadge label={String(foraSla)} tone={foraSla > 0 ? "warning" : "success"} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Tabela de Detalhamento Analítico Padronizada com Paginação */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">Detalhamento Analítico das Rotas</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rota</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="text-center">Paradas</TableHead>
                <TableHead className="text-center">Concluídas</TableHead>
                <TableHead className="text-center">Insucessos</TableHead>
                <TableHead className="text-center">Taxa Conclusão</TableHead>
                <TableHead className="text-right">Proventos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginacao.visiveis.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-semibold text-sm">{r.nome}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{dataCurta(r.data)}</TableCell>
                  <TableCell className="text-center numeric-data">{r.totalParadas}</TableCell>
                  <TableCell className="text-center numeric-data text-emerald-600 font-medium">
                    {r.concluidas}
                  </TableCell>
                  <TableCell className="text-center numeric-data text-rose-600 font-medium">
                    {r.insucessos}
                  </TableCell>
                  <TableCell className="text-center">
                    <StatusBadge
                      label={`${r.taxaSucesso}%`}
                      tone={r.taxaSucesso >= 90 ? "success" : r.taxaSucesso >= 70 ? "warning" : "destructive"}
                    />
                  </TableCell>
                  <TableCell className="text-right font-semibold numeric-data">
                    {euro(r.proventos)}
                  </TableCell>
                </TableRow>
              ))}
              {rotasFiltradas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                    Nenhuma rota encontrada para os filtros selecionados.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {rotasFiltradas.length > 0 && <Paginacao estado={paginacao} />}
        </CardContent>
      </Card>
    </AdminShell>
  );
}
