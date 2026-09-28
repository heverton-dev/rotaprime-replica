import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminShell } from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  StatusBadge,
  FilterBar,
  FiltroSelect,
  SearchInput,
  KpiStrip,
  Paginacao,
  BotaoExportarPdf,
  exportarRelatorioPdf,
  usePaginacao,
  SegmentedTabs,
  type FiltroAtivo,
} from "@/shared";
import { euro, dataCurta } from "@/lib/domain";
import { toast } from "sonner";
import { GerarCicloModal } from "@/components/tesouraria/GerarCicloModal";
import { CalendarRange, FileDown, CheckCircle2 } from "lucide-react";
import { gerarSepaXml, descarregarArquivoXml } from "@/lib/banco/sepaXmlGenerator";

export const Route = createFileRoute("/_authenticated/tesouraria")({
  head: () => ({
    meta: [{ title: "Tesouraria — Prime Router" }],
  }),
  component: Tesouraria,
});

function Tesouraria() {
  const qc = useQueryClient();
  const [modalCicloAberto, setModalCicloAberto] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState<"estafetas" | "despesas">("estafetas");

  // Query de pagamentos de estafetas
  const pagamentos = useQuery({
    queryKey: ["pagamentos-tesouraria"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courier_payments")
        .select("*, profile:user_id(nome, iban, periodicidade_pagamento)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  // Query de despesas operacionais da frota / colaboradores
  const despesasOperacionais = useQuery({
    queryKey: ["despesas-tesouraria"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("expenses")
        .select("*, profile:user_id(nome)")
        .order("data", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: abaAtiva === "despesas",
  });

  // Mutação para liquidar pagamento
  const liquidar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("courier_payments")
        .update({ data_pagamento: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Pagamento liquidado com sucesso.");
      void qc.invalidateQueries({ queryKey: ["pagamentos-tesouraria"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  // Mutação para aprovar / reembolsar despesa
  const aprovarDespesa = useMutation({
    mutationFn: async ({ id, estado }: { id: string; estado: string }) => {
      const { error } = await supabase
        .from("expenses")
        .update({ estado })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Estado da despesa atualizado.");
      void qc.invalidateQueries({ queryKey: ["despesas-tesouraria"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const lista = pagamentos.data ?? [];
  const listaDespesas = despesasOperacionais.data ?? [];

  // Filtros e pesquisa para estafetas
  const [pesquisa, setPesquisa] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");

  const pagamentosFiltrados = lista.filter((p: any) => {
    const nome = p.profile?.nome || "";
    const iban = p.profile?.iban || "";
    const matchTexto =
      !pesquisa.trim() ||
      nome.toLowerCase().includes(pesquisa.toLowerCase().trim()) ||
      iban.toLowerCase().includes(pesquisa.toLowerCase().trim());
    const matchEstado =
      filtroEstado === "todos" ||
      (filtroEstado === "pago" && !!p.data_pagamento) ||
      (filtroEstado === "pendente" && !p.data_pagamento);
    return matchTexto && matchEstado;
  });

  const paginacaoEstafetas = usePaginacao(pagamentosFiltrados, 10);

  // Filtros e paginação para despesas
  const [pesquisaDespesa, setPesquisaDespesa] = useState("");
  const despesasFiltradas = listaDespesas.filter((d: any) => {
    const nome = d.profile?.nome || "";
    const desc = d.descricao || "";
    const tipo = d.tipo || "";
    return (
      !pesquisaDespesa.trim() ||
      nome.toLowerCase().includes(pesquisaDespesa.toLowerCase().trim()) ||
      desc.toLowerCase().includes(pesquisaDespesa.toLowerCase().trim()) ||
      tipo.toLowerCase().includes(pesquisaDespesa.toLowerCase().trim())
    );
  });
  const paginacaoDespesas = usePaginacao(despesasFiltradas, 10);

  // KPIs Estafetas
  const totalExtratos = lista.length;
  const pendentesValor = lista.filter((p: any) => !p.data_pagamento).reduce((acc: number, p: any) => acc + Number(p.valor_total || 0), 0);
  const liquidadoValor = lista.filter((p: any) => !!p.data_pagamento).reduce((acc: number, p: any) => acc + Number(p.valor_total || 0), 0);
  const estafetasUnicos = new Set(lista.map((p: any) => p.user_id)).size;

  // KPIs Despesas
  const totalDespesas = listaDespesas.length;
  const valorTotalDespesas = listaDespesas.reduce((acc: number, d: any) => acc + Number(d.valor || 0), 0);
  const reembolsaveisPendentes = listaDespesas.filter((d: any) => d.reembolsavel && d.estado === "pendente").reduce((acc: number, d: any) => acc + Number(d.valor || 0), 0);

  const filtrosAtivos: FiltroAtivo[] = [];
  if (pesquisa.trim()) {
    filtrosAtivos.push({
      id: "pesquisa",
      label: `Pesquisa: ${pesquisa}`,
      onRemover: () => setPesquisa(""),
    });
  }
  if (filtroEstado !== "todos") {
    filtrosAtivos.push({
      id: "estado",
      label: `Estado: ${filtroEstado === "pago" ? "Liquidados" : "Pendentes"}`,
      onRemover: () => setFiltroEstado("todos"),
    });
  }

  const limparFiltros = () => {
    setPesquisa("");
    setFiltroEstado("todos");
  };

  // Exportar PDF do relatório geral
  const exportarPdfGeral = async () => {
    if (abaAtiva === "estafetas") {
      await exportarRelatorioPdf({
        titulo: "Relatório de Tesouraria — Extratos de Estafetas",
        subtitulo: `Total: ${pagamentosFiltrados.length} extratos filtrados`,
        kpis: [
          { label: "Total Extratos", valor: totalExtratos },
          { label: "Pendente a Liquidar", valor: euro(pendentesValor) },
          { label: "Total Liquidado", valor: euro(liquidadoValor) },
          { label: "Estafetas", valor: estafetasUnicos },
        ],
        colunas: ["Colaborador", "IBAN", "Periodicidade", "Período", "Paradas", "Reembolsos", "Valor Total", "Estado"],
        linhas: pagamentosFiltrados.map((p: any) => [
          p.profile?.nome ?? "Desconhecido",
          p.profile?.iban ?? "Não registado",
          p.periodicidade || "semanal",
          `${dataCurta(p.periodo_inicio)} até ${dataCurta(p.periodo_fim)}`,
          String(p.paradas_pagas || 0),
          euro(Number(p.valor_reembolsos || 0)),
          euro(Number(p.valor_total || 0)),
          p.data_pagamento ? `Pago (${dataCurta(p.data_pagamento)})` : "Pendente",
        ]),
        nomeArquivo: "tesouraria-extratos-estafetas",
      });
    } else {
      await exportarRelatorioPdf({
        titulo: "Relatório de Tesouraria — Despesas Operacionais e Frota",
        subtitulo: `Total: ${despesasFiltradas.length} despesas registadas`,
        kpis: [
          { label: "Total Despesas", valor: totalDespesas },
          { label: "Valor Total", valor: euro(valorTotalDespesas) },
          { label: "Reembolsos Pendentes", valor: euro(reembolsaveisPendentes) },
        ],
        colunas: ["Data", "Colaborador", "Tipo", "Descrição", "Reembolsável", "Valor", "Estado"],
        linhas: despesasFiltradas.map((d: any) => [
          dataCurta(d.data),
          d.profile?.nome ?? "Empresa",
          d.tipo || "Geral",
          d.descricao || "—",
          d.reembolsavel ? "Sim" : "Não",
          euro(Number(d.valor || 0)),
          d.estado || "pendente",
        ]),
        nomeArquivo: "tesouraria-despesas-frota",
      });
    }
  };

  // Exportar Extrato Individual em PDF com Padrão Corporativo e Assinaturas
  const exportarExtratoIndividual = async (pagamento: any) => {
    const nome = pagamento.profile?.nome || "Colaborador";
    const estaLiquidado = Boolean(pagamento.data_pagamento);

    await exportarRelatorioPdf({
      titulo: `Extrato de Pagamento — ${nome}`,
      subtitulo: `Período: ${dataCurta(pagamento.periodo_inicio)} a ${dataCurta(pagamento.periodo_fim)} (${pagamento.periodicidade || "semanal"})`,
      departamento: "Tesouraria & Fechamento DSP",
      marcaDagua: estaLiquidado ? "LIQUIDADO" : "PENDENTE",
      kpis: [
        { label: "Paradas Executadas", valor: pagamento.paradas_pagas || 0 },
        { label: "Remuneração Paradas", valor: euro(Number(pagamento.valor_paradas || 0)) },
        { label: "Reembolsos Adicionais", valor: euro(Number(pagamento.valor_reembolsos || 0)) },
        { label: "Total Líquido", valor: euro(Number(pagamento.valor_total || 0)) },
      ],
      colunas: ["Rubrica", "Detalhe / Referência", "Valor (€)"],
      linhas: [
        ["Entregas e Paradas", `${pagamento.paradas_pagas || 0} paradas validadas no período`, euro(Number(pagamento.valor_paradas || 0))],
        ["Reembolsos Aprovados", "Despesas operacionais e combustível reembolsável", euro(Number(pagamento.valor_reembolsos || 0))],
        ["IBAN de Liquidação", pagamento.profile?.iban || "Não cadastrado", "—"],
        ["Estado da Conta", estaLiquidado ? `Liquidado a ${dataCurta(pagamento.data_pagamento)}` : "Pendente de Liquidação Bancária", euro(Number(pagamento.valor_total || 0))],
      ],
      assinaturas: {
        declaracao:
          "Declaro para os devidos efeitos legais e fiscais ter conferido as paradas executadas e valores discriminados neste extrato de prestação de serviços de entrega, confirmando o montante líquido acordado.",
        titular1: {
          nome: "Direção de Operações & Frota",
          cargo: "Prime Router DSP Management",
          documento: "Certificação Operacional",
        },
        titular2: {
          nome: nome,
          cargo: "Prestador de Serviços / Estafeta",
          documento: pagamento.profile?.iban ? `IBAN: ${pagamento.profile.iban}` : "Documento de Identificação",
        },
      },
      nomeArquivo: `extrato-${nome.toLowerCase().replace(/\s+/g, "-")}-${pagamento.periodo_inicio}`,
    });
  };

  const exportarLoteSepa = () => {
    const pendentesComIban = pagamentosFiltrados
      .filter((p: any) => !p.data_pagamento && p.profile?.iban && Number(p.valor_total) > 0)
      .map((p: any) => ({
        id: p.id,
        nome: p.profile?.nome || "Estafeta",
        iban: p.profile.iban,
        valor: Number(p.valor_total),
        referencia: `PrimeRouter ${dataCurta(p.periodo_inicio)}-${dataCurta(p.periodo_fim)}`,
      }));

    if (!pendentesComIban.length) {
      toast.warning("Nenhum pagamento pendente com IBAN válido encontrado no filtro atual.");
      return;
    }

    const { xml, totalRegistos, valorTotal } = gerarSepaXml(pendentesComIban, {
      nomeEmpresa: "PRIME ROUTER LOGISTICA LDA",
      nifEmpresa: "512345678",
      ibanOrdenante: "PT50003500000000000000001",
    });

    descarregarArquivoXml(xml, `remessa-sepa-${new Date().toISOString().slice(0, 10)}`);
    toast.success(`Remessa SEPA gerada: ${totalRegistos} transferências (${euro(valorTotal)}).`);
  };

  return (
    <AdminShell
      titulo="Tesouraria e Finanças"
      descricao="Gestão centralizada de pagamentos a estafetas, reembolsos e controle de despesas operacionais da frota."
      acoes={
        <div className="flex items-center gap-2">
          <BotaoExportarPdf onExportar={exportarPdfGeral} />
          <Button
            size="sm"
            variant="outline"
            onClick={exportarLoteSepa}
            disabled={!pagamentosFiltrados.length}
            className="gap-1.5"
          >
            <FileDown className="h-4 w-4" />
            Remessa SEPA (XML)
          </Button>
          <Button
            size="sm"
            onClick={() => setModalCicloAberto(true)}
            className="gap-1.5"
          >
            <CalendarRange className="h-4 w-4" />
            Gerar Ciclo de Faturação
          </Button>
        </div>
      }
    >
      {/* Seletor de Abas da Tesouraria */}
      <div className="mb-4">
        <SegmentedTabs
          valor={abaAtiva}
          onChange={(v) => setAbaAtiva(v as "estafetas" | "despesas")}
          opcoes={[
            { valor: "estafetas", label: "Extratos de Estafetas (Ciclos)" },
            { valor: "despesas", label: "Despesas da Frota e Fornecedores" },
          ]}
        />
      </div>

      {abaAtiva === "estafetas" ? (
        <>
          {/* 1. Filtros no topo */}
          <FilterBar ativos={filtrosAtivos} onLimpar={limparFiltros}>
            <SearchInput
              placeholder="Pesquisar por colaborador ou IBAN…"
              valor={pesquisa}
              onChange={setPesquisa}
              className="w-full sm:w-64"
            />
            <FiltroSelect
              rotulo="Estado de Liquidação"
              valor={filtroEstado}
              onChange={setFiltroEstado}
              opcoes={[
                { valor: "todos", label: "Todos os registos" },
                { valor: "pendente", label: "Apenas pendentes" },
                { valor: "pago", label: "Apenas liquidados" },
              ]}
            />
          </FilterBar>

          {/* 2. Cards de KPI */}
          <div className="mb-4">
            <KpiStrip
              ariaLabel="Indicadores de tesouraria"
              itens={[
                { label: "Total Extratos", valor: String(totalExtratos) },
                {
                  label: "Pendente a Liquidar",
                  valor: euro(pendentesValor),
                  tone: pendentesValor > 0 ? "warning" : "muted",
                },
                { label: "Total Liquidado", valor: euro(liquidadoValor), tone: "success" },
                { label: "Colaboradores", valor: String(estafetasUnicos), tone: "info" },
              ]}
            />
          </div>

          {/* 3. Lista de Extratos Padronizada com Paginação */}
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base">Extratos e Folhas de Liquidação</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {pagamentosFiltrados.length === 0 ? (
                  <p className="p-6 text-sm text-muted-foreground text-center">
                    Nenhum registo financeiro encontrado.
                  </p>
                ) : (
                  paginacaoEstafetas.visiveis.map((p: any) => (
                    <div
                      key={p.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-card hover:bg-accent/40 transition-colors gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm">{p.profile?.nome ?? "Desconhecido"}</p>
                          <span className="text-xs rounded bg-muted px-1.5 py-0.5 capitalize text-muted-foreground">
                            {p.periodicidade || "semanal"}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          IBAN: {p.profile?.iban ?? "Não registado"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Período: {dataCurta(p.periodo_inicio)} até {dataCurta(p.periodo_fim)} · {p.paradas_pagas || 0} paradas · Reembolsos: {euro(Number(p.valor_reembolsos || 0))}
                        </p>
                      </div>
                      <div className="flex flex-wrap sm:flex-col items-end gap-2 min-w-[140px] w-full sm:w-auto justify-between sm:justify-start">
                        <span className="text-lg font-bold text-primary">
                          {euro(Number(p.valor_total))}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            title="Exportar Extrato PDF deste estafeta"
                            onClick={() => exportarExtratoIndividual(p)}
                            className="h-8 px-2 text-xs gap-1"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                            PDF
                          </Button>
                          {p.data_pagamento ? (
                            <StatusBadge label={`Pago a ${dataCurta(p.data_pagamento)}`} tone="success" />
                          ) : (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => liquidar.mutate(p.id)}
                              disabled={liquidar.isPending}
                              className="h-8 gap-1 text-xs"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Liquidar
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {pagamentosFiltrados.length > 0 && <Paginacao estado={paginacaoEstafetas} />}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          {/* Visão de Despesas da Frota e Fornecedores */}
          <div className="mb-4">
            <SearchInput
              placeholder="Pesquisar por colaborador, tipo ou descrição…"
              valor={pesquisaDespesa}
              onChange={setPesquisaDespesa}
              className="w-full sm:w-72"
            />
          </div>

          <div className="mb-4">
            <KpiStrip
              ariaLabel="Indicadores de despesas operacionais"
              itens={[
                { label: "Total Despesas", valor: String(totalDespesas) },
                { label: "Total Despesas Registadas", valor: euro(valorTotalDespesas), tone: "muted" },
                {
                  label: "Reembolsos Pendentes",
                  valor: euro(reembolsaveisPendentes),
                  tone: reembolsaveisPendentes > 0 ? "warning" : "success",
                },
              ]}
            />
          </div>

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base">Despesas Operacionais e Reembolsos de Frota</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {despesasFiltradas.length === 0 ? (
                  <p className="p-6 text-sm text-muted-foreground text-center">
                    Nenhuma despesa operacional registada.
                  </p>
                ) : (
                  paginacaoDespesas.visiveis.map((d: any) => (
                    <div
                      key={d.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-card hover:bg-accent/40 transition-colors gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm capitalize">{d.tipo || "Geral"}</span>
                          <span className="text-xs text-muted-foreground">· {dataCurta(d.data)}</span>
                          {d.reembolsavel && (
                            <span className="text-[10px] bg-primary/10 text-primary font-medium px-1.5 py-0.5 rounded">
                              Reembolsável
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-foreground/80">
                          {d.descricao || "Sem descrição"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Colaborador: {d.profile?.nome ?? "Empresa"} {d.km ? `· ${d.km} km` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap sm:flex-col items-end gap-2 min-w-[120px] w-full sm:w-auto justify-between sm:justify-start">
                        <span className="text-lg font-bold text-foreground">
                          {euro(Number(d.valor || 0))}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge
                            label={d.estado}
                            tone={
                              d.estado === "aprovada"
                                ? "success"
                                : d.estado === "rejeitada"
                                ? "danger"
                                : "warning"
                            }
                          />
                          {d.estado === "pendente" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => aprovarDespesa.mutate({ id: d.id, estado: "aprovada" })}
                              disabled={aprovarDespesa.isPending}
                              className="h-7 text-xs"
                            >
                              Aprovar
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {despesasFiltradas.length > 0 && <Paginacao estado={paginacaoDespesas} />}
            </CardContent>
          </Card>
        </>
      )}

      {/* Modal de Geração Parametrizada de Ciclos */}
      <GerarCicloModal
        aberto={modalCicloAberto}
        onAbertoChange={setModalCicloAberto}
      />
    </AdminShell>
  );
}
